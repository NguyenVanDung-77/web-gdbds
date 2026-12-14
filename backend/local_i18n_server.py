
from pathlib import Path
from functools import lru_cache

import os
import sqlite3
import threading

import torch

from fastapi import (
    FastAPI,
    HTTPException,
)

from pydantic import (
    BaseModel,
    Field,
)

from transformers import (
    M2M100ForConditionalGeneration,
    M2M100Tokenizer,
)

# =====================================================
# CONFIGURATION
# =====================================================

MODEL = "facebook/m2m100_418M"

LANGUAGES = {
    "en": "en",
    "zh-CN": "zh",
    "ko": "ko",
    "ja": "ja",
    "fr": "fr",
    "ru": "ru",
}

DATABASE = (
    Path(__file__).resolve().parent
    / "runtime"
    / "translations.sqlite3"
)

DATABASE.parent.mkdir(
    parents=True,
    exist_ok=True,
)

LOCK = threading.RLock()

app = FastAPI(
    title="Vạn Tín Land Local Translation"
)

torch.set_num_threads(
    max(
        1,
        min(4, os.cpu_count() or 2),
    )
)


# =====================================================
# REQUEST MODEL
# =====================================================

class TranslationRequest(BaseModel):
    target: str

    texts: list[str] = Field(
        min_length=1,
        max_length=40,
    )


# =====================================================
# DATABASE
# =====================================================

def db_connect():
    db = sqlite3.connect(
        DATABASE,
        timeout=60,
    )

    db.execute(
        """
        CREATE TABLE IF NOT EXISTS translations (
            target TEXT NOT NULL,
            source TEXT NOT NULL,
            translated TEXT NOT NULL,
            PRIMARY KEY (
                target,
                source
            )
        )
        """
    )

    return db


# =====================================================
# LOAD MODEL ONCE
# =====================================================

@lru_cache(maxsize=1)
def load_model():
    tokenizer = (
        M2M100Tokenizer.from_pretrained(
            MODEL
        )
    )

    model = (
        M2M100ForConditionalGeneration
        .from_pretrained(MODEL)
    )

    device = (
        "cuda"
        if torch.cuda.is_available()
        else "cpu"
    )

    model = model.to(device)
    model.eval()

    return (
        tokenizer,
        model,
        device,
    )


# =====================================================
# SPLIT LONG TEXT
# =====================================================

def split_text(
    text: str,
    limit: int = 320,
):
    if len(text) <= limit:
        return [text]

    chunks = []
    rest = text

    while len(rest) > limit:
        ends = [
            rest.rfind(
                "\n",
                100,
                limit,
            ),
            rest.rfind(
                ". ",
                100,
                limit,
            ),
            rest.rfind(
                " ",
                100,
                limit,
            ),
        ]

        pos = max(ends)

        if pos < 100:
            pos = limit
        else:
            pos += 1

        chunks.append(
            rest[:pos].strip()
        )

        rest = rest[pos:]

    if rest.strip():
        chunks.append(
            rest.strip()
        )

    return [
        part
        for part in chunks
        if part
    ]


# =====================================================
# TRANSLATE BATCH
# =====================================================

def translate_chunks(
    chunks,
    target,
):
    tokenizer, model, device = (
        load_model()
    )

    tokenizer.src_lang = "vi"

    translated = []

    # Greedy decoding:
    # ít tính toán hơn beam search.
    #
    # Tăng batch từ 4 lên 8.
    for offset in range(
        0,
        len(chunks),
        8,
    ):
        group = chunks[
            offset:offset + 8
        ]

        batch = tokenizer(
            group,
            return_tensors="pt",
            padding=True,
            truncation=True,
            max_length=384,
        )

        input_length = int(
            batch["input_ids"].shape[1]
        )

        inputs = {
            key: value.to(device)
            for key, value
            in batch.items()
        }

        with torch.inference_mode():
            output = model.generate(
                **inputs,

                forced_bos_token_id=(
                    tokenizer.get_lang_id(
                        target
                    )
                ),

                num_beams=1,
                do_sample=False,

                max_new_tokens=min(
                    256,
                    max(
                        64,
                        input_length * 2,
                    ),
                ),
            )

        translated.extend(
            tokenizer.batch_decode(
                output,
                skip_special_tokens=True,
            )
        )

    return translated


# =====================================================
# HEALTH
# =====================================================

@app.get("/health")
def health():
    return {
        "ok": True,
        "model": MODEL,
        "service":
            "Van Tin Land Local Translation",
        "languages":
            list(LANGUAGES),
        "model_loaded":
            load_model.cache_info().currsize > 0,
        "requires_google_api_key":
            False,
    }


# =====================================================
# TRANSLATE
# =====================================================

@app.post("/translate")
def translate(
    payload: TranslationRequest
):
    if (
        payload.target
        not in LANGUAGES
    ):
        raise HTTPException(
            status_code=400,
            detail="Unsupported language",
        )

    if any(
        not isinstance(s, str)
        or len(s) > 5000
        for s in payload.texts
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid text",
        )

    if sum(
        len(s)
        for s in payload.texts
    ) > 12000:
        raise HTTPException(
            status_code=400,
            detail="Batch too large",
        )

    # Mô hình chia sẻ giữa các yêu cầu.
    # Tránh hai luồng thay đổi src_lang
    # đồng thời.
    with LOCK:
        db = db_connect()

        try:
            result = {}
            missing = []

            # =====================================
            # READ SQLITE CACHE
            # =====================================

            for text in payload.texts:
                if not text.strip():
                    result[text] = text
                    continue

                cached = db.execute(
                    """
                    SELECT translated
                    FROM translations
                    WHERE target = ?
                    AND source = ?
                    """,
                    (
                        payload.target,
                        text,
                    ),
                ).fetchone()

                if cached:
                    result[text] = cached[0]

                elif text not in missing:
                    missing.append(text)

            # =====================================
            # TRANSLATE ONLY MISSING TEXT
            # =====================================

            if missing:
                chunks = []
                ranges = []

                for source in missing:
                    parts = split_text(
                        source
                    )

                    ranges.append(
                        (
                            source,
                            len(chunks),
                            len(parts),
                        )
                    )

                    chunks.extend(parts)

                try:
                    rendered = translate_chunks(
                        chunks,
                        LANGUAGES[
                            payload.target
                        ],
                    )

                except Exception as err:
                    raise HTTPException(
                        status_code=503,
                        detail=(
                            "Translation model error: "
                            + type(err).__name__
                        ),
                    ) from err

                # =================================
                # WRITE CACHE
                # =================================

                for (
                    source,
                    start,
                    count,
                ) in ranges:
                    output = " ".join(
                        rendered[
                            start:start + count
                        ]
                    ).strip() or source

                    result[source] = output

                    db.execute(
                        """
                        INSERT OR REPLACE
                        INTO translations
                        (
                            target,
                            source,
                            translated
                        )
                        VALUES (?, ?, ?)
                        """,
                        (
                            payload.target,
                            source,
                            output,
                        ),
                    )

                db.commit()

            return {
                "translations": [
                    result[s]
                    for s in payload.texts
                ]
            }

        finally:
            db.close()
