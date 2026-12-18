# Automatic deployment

Push to main runs all CI checks, then automatically deploys the tested images when DEPLOY_ENABLED=true. Pull requests never deploy. Manual workflow_dispatch with deploy=true remains available. Configure the production environment and VPS SSH secrets before enabling DEPLOY_ENABLED. The VPS currently uses /home/vu/apps/gdbds; do not initialize a new database or replace its .env. See the production setup section below for required secrets. Existing deployments must be backed up and bootstrapped into releases before enabling automatic deployment.

# CI/CD và vận hành production (VPS `/opt/gdbds`)

Tài liệu này mô tả quy trình CI/CD cho `NguyenVanDung-77/web-gdbds`:
GitHub Actions kiểm tra pull request/push `main`; deploy production tự chạy sau push main khi DEPLOY_ENABLED=true; cũng có thể chạy thủ công
bằng **Run workflow** sau khi toàn bộ kiểm tra bắt buộc đạt.

> Trạng thái hiện tại: workflow, cấu hình, fixture và script deploy đã được chuẩn bị
> trong working tree. Tài khoản hiện tại chỉ có quyền đọc repository nên chưa thể
> push workflow, tạo environment/secrets hoặc đổi required checks. Domain, SSH,
> credentials production và VPS sẽ được điền sau; chưa deploy production từ môi
> trường này.

## 1. Kiến trúc CI/CD

Workflow chính: `.github/workflows/ci-deploy.yml`

- Chạy khi `pull_request`, push `main`, hoặc `workflow_dispatch`.
- `pull_request` và push `main` chỉ chạy CI, không deploy.
- `workflow_dispatch` có input `deploy` (boolean, mặc định `false`). Deploy chỉ
  chạy khi chọn `deploy=true`, ref là `refs/heads/main`, biến
  `DEPLOY_ENABLED=true`, và tất cả job bắt buộc thành công.
- Tất cả action được pin theo commit SHA; quyền mặc định là `contents: read`,
  chỉ job CodeQL có thêm `security-events: write`.

Các job kiểm tra bắt buộc:

| Job | Nội dung |
| --- | --- |
| Frontend lint, build and Playwright | Node 24, cache npm, `npm ci`, `npm run lint`, build, Playwright smoke test bằng Chromium. Test mock API, chặn mọi request ra ngoài localhost (không gọi Google/CAPTCHA/mail thật). Báo cáo HTML, JUnit, ảnh/video/trace khi lỗi được upload artifact. |
| Backend verify with MariaDB | Java 17, Maven 3.9 qua wrapper `backend/mvnw`, cache Maven; MariaDB 10.11 với schema/seed giả trong `backend/src/test/resources/fixtures/`; chạy `mvnw verify`, kiểm tra context khởi động, kết nối database và payload `/api/health`. |
| Dependency vulnerability scan | Trivy quét dependency npm/Maven; lỗ hổng `HIGH`/`CRITICAL` có bản sửa (ignore-unfixed) làm fail job. |
| Secret scan (current tree) | Gitleaks bản pin checksum, quét mã nguồn hiện tại/PR với `--no-git --redact`; không quét lịch sử và không in giá trị secret. |
| CodeQL Java / JavaScript | CodeQL phân tích Java và JavaScript/TypeScript. |
| Docker image scan and stack smoke test | Build hai image từ commit đang kiểm tra; Trivy quét image; chạy Compose với MariaDB 10.11 + fixture giả; kiểm tra `/`, `/api/health` (status OK + `sha` đúng commit), `/api/properties`, `/api/projects`; dừng DB để kiểm tra 503 rồi khởi động lại và kiểm tra dữ liệu còn; restart container và kiểm tra phục hồi. Log lỗi stack được upload khi fail. |

`deploy` phụ thuộc tất cả job trên. Deploy dùng chung một concurrency group
`production-deploy` (`cancel-in-progress: false`) để không chạy hai deploy đồng thời.

Workflow uptime: `.github/workflows/uptime.yml`, cron mỗi 15 phút, chỉ chạy khi
đã cấu hình `PROD_BASE_URL` và `DEPLOY_ENABLED=true`. Kiểm tra
`/api/health` trả `status: "OK"` và `sha` là commit 40 ký tự; lỗi làm workflow fail
và GitHub gửi thông báo mặc định.

Dependabot: `.github/dependabot.yml`, hàng tuần cho npm (`/frontend`), Maven
(`/backend`), Docker (`/backend`, `/frontend`) và GitHub Actions (`/`).

## 2. Thiết lập GitHub (người có quyền ghi repository)

1. Tạo environment tên **`production`** (Settings → Environments). Khuyến nghị bật
   required reviewers/restrict branches `main` nếu cần.
2. Thêm **Secrets** cho environment `production`:

   | Secret | Nội dung |
   | --- | --- |
   | `VPS_HOST` | IP hoặc hostname VPS |
   | `VPS_USER` | User SSH có quyền chạy Docker và ghi `/opt/gdbds` |
   | `VPS_PORT` | Cổng SSH, ví dụ `22` |
   | `VPS_SSH_KEY` | Private key SSH (toàn bộ nội dung PEM/OpenSSH) |
   | `VPS_KNOWN_HOSTS` | Dòng host key tin cậy của VPS, lấy từ `ssh-keyscan -p <port> <host>`; với cổng khác 22 phải có dạng `[host]:port`. Không dùng `StrictHostKeyChecking=no`. |

3. Thêm **Variables** cấp repository:

   | Variable | Giá trị |
   | --- | --- |
   | `DEPLOY_ENABLED` | Đặt `false` trong lúc bootstrap; chỉ đổi `true` khi đã sẵn sàng deploy |
   | `VPS_APP_DIR` | `/opt/gdbds` |
   | `PROD_BASE_URL` | `https://ten-mien-that-cua-ban` (không có dấu `/` cuối cũng được) |
   | `VITE_TURNSTILE_SITE_KEY` | Site key Turnstile thật của domain |
   | `GOOGLE_CLIENT_ID` | Google OAuth client ID thật |

4. Bật branch protection cho `main` với required status checks:
   - `Frontend lint, build and Playwright`
   - `Backend verify with MariaDB`
   - `Dependency vulnerability scan`
   - `Secret scan (current tree)`
   - `CodeQL Java`
   - `CodeQL JavaScript`
   - `Docker image scan and stack smoke test`

   Deploy tự động sau push main khi bật DEPLOY_ENABLED; required checks kiểm tra push
   `main` thành deploy tự động.

## 3. Bootstrap VPS lần đầu

Chuẩn bị trên VPS (Ubuntu/Debian hoặc tương đương):

- Docker Engine + Docker Compose v2, `git`, `curl`, `openssl`, `ssh-keygen`, Nginx.
- User trong group `docker` (hoặc cấp quyền tương đương) và sở hữu `/opt/gdbds`.
- Domain đã trỏ về VPS; mở cổng 80/443 cho Nginx. App chỉ bind
  `127.0.0.1:${APP_PORT}` (mặc định `18763`), DB/backend không publish ra ngoài.

### 3.1. Chuẩn bị thư mục, SQL riêng và `.env`

SQL thật **không** đi qua GitHub/CI/artifact. Chép thủ công bản SQL local lên VPS:

```bash
sudo mkdir -p /opt/gdbds
sudo chown "$USER":"$USER" /opt/gdbds
# Từ máy local (hoặc kênh truyền riêng):
# scp 001-web_gdbds.sql user@vps:/opt/gdbds/db/001-web_gdbds.sql
```

Trên VPS, lấy script bootstrap từ checkout tạm (không cần giữ repo trên VPS):

```bash
git clone https://github.com/NguyenVanDung-77/web-gdbds.git /tmp/web-gdbds-bootstrap
sh /tmp/web-gdbds-bootstrap/deploy/init.sh /opt/gdbds
```

Script tạo `/opt/gdbds/{releases,backups,db}`, tạo `/opt/gdbds/.env` từ
`.env.example` (quyền `600`) và sinh ngẫu nhiên `DB_PASSWORD`,
`DB_ROOT_PASSWORD`, `JWT_SECRET` nếu chưa có `.env`. Sau đó sửa `.env` bằng
`nano /opt/gdbds/.env`:

- `APP_PORT=18763` (hoặc cổng nội bộ khác, nhớ sửa cả proxy Nginx).
- `FRONTEND_BASE_URL=https://ten-mien-that-cua-ban`.
- Cặp `TURNSTILE_SECRET` (backend, trong `.env`) và
  `VITE_TURNSTILE_SITE_KEY` (build frontend image từ GitHub Variable) phải khớp nhau
  và đúng domain.
- `GOOGLE_CLIENT_ID` (build frontend + backend), `MAIL_USERNAME`,
  `MAIL_PASSWORD`, `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `NEWS_API_KEY`,
  `GOOGLE_TRANSLATE_API_KEY` và credentials Cloudinary nếu dùng.
- Không commit `.env`; giữ file ngoài mọi release. Ở VPS không có repo Git chứa
  `.env`.
- Đặt SQL riêng tại `/opt/gdbds/db/001-web_gdbds.sql` (quyền hạn chế, ví dụ `600`).
  Không đặt file SQL nào khác trong thư mục này.
- Có thể preload DB image một lần: `docker pull mariadb:10.11` (VPS cần Internet
  cho lần đầu nếu chưa có image).

### 3.2. Nginx, domain và TLS

Sao chép `deploy/nginx-vps.conf` thành site Nginx riêng, thay `YOUR_DOMAIN` bằng
domain thật và giữ `proxy_pass http://127.0.0.1:18763;` khớp `APP_PORT`. Không ghi
đè site đang có; `nginx -t` rồi reload. Cấp TLS (Let's Encrypt/certbot hoặc cơ chế
hiện có của VPS), redirect HTTP → HTTPS và kiểm tra chứng chỉ hợp lệ trước khi bật
CD. `PROD_BASE_URL` phải là HTTPS và public `/api/health` phải tới được từ Internet.

### 3.3. Deploy lần đầu

1. Người có quyền ghi push workflow cùng thay đổi này lên `main`.
2. Cấu hình secrets/variables và required checks như mục 2; đặt
   `DEPLOY_ENABLED=false` trong lúc kiểm tra CI lần đầu.
3. Khi VPS, domain/TLS, `.env` và SQL riêng đã sẵn sàng, đặt
   `DEPLOY_ENABLED=true`.
4. Vào GitHub Actions → **CI and production deploy** → **Run workflow** trên nhánh
   `main`, chọn `deploy=true`.
5. Workflow chạy đủ CI/security; sau đó đóng gói đúng hai image đã smoke test
   (`gdbds-backend:<sha>`, `gdbds-web:<sha>`) cùng `compose.yaml`/`release.sh` của
   commit đó, tải qua SSH đã xác minh host key, `docker load` trên VPS và chạy
   release. **Không build lại image trên production.**
6. Lần deploy đầu chưa có volume `gdbds_db_data`, MariaDB tự import
   `/opt/gdbds/db/001-web_gdbds.sql` vào volume mới. Các lần sau volume đã có dữ
   liệu nên SQL **không** tự import lại. Script không xóa volume.
7. Deploy xác minh cả localhost (`http://127.0.0.1:${APP_PORT}/api/health`) lẫn
   HTTPS public (`${PROD_BASE_URL}/api/health`) có `status: "OK"` và `sha` đúng
   commit, đồng thời kiểm tra `/`, `/api/properties`, `/api/projects`.

Sau khi stack chạy, tạo tài khoản admin đầu tiên theo `deploy/ADMIN.md` nếu cần.

## 4. Tổ chức release, cập nhật, backup và rollback

Bố cục trên VPS (giữ tên Compose project `gdbds`):

```text
/opt/gdbds/
├── .env                              # giữ ngoài release, quyền 600
├── db/001-web_gdbds.sql              # SQL riêng, giữ ngoài release
├── backups/                          # backup DB/uploads trước cập nhật
├── releases/<commit-sha>/            # compose.yaml, release.sh, REVISION
├── current -> releases/<sha>         # release đang chạy
└── previous -> releases/<sha-cũ>     # release trước để rollback
```

Docker named volumes `gdbds_db_data` và `gdbds_uploads` nằm ngoài thư mục release.
Chỉ mounts SQL vào MariaDB read-only; MariaDB chỉ chạy init khi data dir trống.

Mỗi lần deploy mới (khi đã có release trước):

1. Backup database trước khi thay container:
   `/opt/gdbds/backups/db-<UTC>-before-<sha>.sql` (dùng `mariadb-dump
   --single-transaction --routines --triggers`, quyền file hạn chế).
2. Backup volume uploads:
   `/opt/gdbds/backups/uploads-<UTC>-before-<sha>.tar.gz`.
3. Giữ image/release cũ; deploy release mới bằng `docker compose ... up -d
   --no-build --remove-orphans` với `IMAGE_TAG`/`APP_BUILD_SHA` là commit SHA.
4. Nếu kiểm tra sau deploy thất bại (bao gồm sai `sha`, public HTTPS lỗi, API lỗi),
   script tự `up` lại release `previous`, kiểm tra lại localhost + public (đúng
   `sha` cũ), cập nhật symlink `current` về release cũ và trả exit code thất bại.
   **Không tự động restore database** trong rollback để tránh ghi đè dữ liệu mới.
   Nếu rollback thất bại, script báo lỗi và giữ nguyên backup để xử lý thủ công.

Rollback thủ công khi cần (ví dụ sau một sự cố đã bị bỏ qua):

```bash
cd /opt/gdbds
readlink -f current previous
OLD_SHA="$(basename "$(readlink -f previous)")"
IMAGE_TAG="$OLD_SHA" APP_BUILD_SHA="$OLD_SHA" \
  GDBDS_ENV_FILE=/opt/gdbds/.env GDBDS_INITDB_DIR=/opt/gdbds/db \
  docker compose -p gdbds --project-directory /opt/gdbds \
    --env-file /opt/gdbds/.env \
    -f "/opt/gdbds/releases/${OLD_SHA}/compose.yaml" \
    up -d --no-build --remove-orphans
ln -sfn "/opt/gdbds/releases/${OLD_SHA}" /opt/gdbds/current.tmp
mv -Tf /opt/gdbds/current.tmp /opt/gdbds/current
curl -fsS "http://127.0.0.1:18763/api/health"
curl -fsS "https://ten-mien-that-cua-ban/api/health"
```

Khôi phục dữ liệu thủ công (chỉ khi thật sự cần; dữ liệu mới sau backup sẽ mất):

```bash
# DB: ví dụ backup db-...sql
docker exec -i gdbds-db-1 sh -c \
  'MYSQL_PWD="$MARIADB_ROOT_PASSWORD" exec mariadb -uroot "$MARIADB_DATABASE"' \
  < /opt/gdbds/backups/db-<timestamp>-before-<sha>.sql

# Uploads: ví dụ backup uploads-...tar.gz
docker run --rm --entrypoint sh \
  -v gdbds_uploads:/uploads \
  -v /opt/gdbds/backups:/backup:ro \
  "gdbds-web:$(basename "$(readlink -f /opt/gdbds/current)")" \
  -c 'tar -xzf "/backup/uploads-<timestamp>-before-<sha>.tar.gz" -C /uploads'
```

Không chạy `docker compose down -v` trên production vì sẽ xóa volumes. Backup và
release cũ có thể dọn thủ công sau khi đã xác nhận ổn định; giữ ít nhất release
`previous` và các backup gần nhất.

## 5. Health check và giám sát

- `GET /api/health` trả `{"status":"OK","sha":"<commit-sha>"}` (HTTP 200) khi
  kết nối database hợp lệ.
- Khi mất database: HTTP 503, `{"status":"ERROR","sha":"<commit-sha>"}` (không lộ
  chi tiết DB trong response).
- `sha` lấy từ biến môi trường `APP_BUILD_SHA` do release truyền vào container
  backend (mặc định `unknown` khi chạy local/test).
- Uptime workflow `.github/workflows/uptime.yml` chạy mỗi 15 phút, chỉ active khi
  `PROD_BASE_URL` có giá trị và `DEPLOY_ENABLED=true`; lỗi làm job fail và kích
  hoạt thông báo GitHub mặc định.

## 6. Secrets, `.env` và lịch sử Git

- `backend/.env` và `frontend/.env` đã được bỏ khỏi Git index
  (`git rm --cached`), bản local của máy hiện tại vẫn được giữ nguyên. Các file
  `.env` bị `.gitignore`; chỉ `.env.example`,
  `backend/.env.example`, `frontend/.env.example` và `frontend/.env.e2e` (cấu hình
  build/test không chứa secrets) được phép.
- Template mới cho root/backend/frontend dùng placeholder rỗng; điền giá trị thật
  cục bộ hoặc trên VPS, không commit.
- Fixture MariaDB trong `backend/src/test/resources/fixtures/` chỉ chứa schema và
  dữ liệu giả (`Fixture ...`, email `*.example.test`), không chứa dữ liệu thật.
- `deploy/db/` bị ignore; SQL thật, `.env`, backup, uploads, private key bị loại
  khỏi artifact CI/deploy. Artifact chỉ gồm báo cáo test/Playwright, log lỗi stack,
  báo cáo secret đã redact, image tar đã test và bundle cấu hình release; workflow
  kiểm tra danh sách file bundle không chứa `.env`, `.sql`, backup, key.

### Lịch sử secret cần xoay vòng

Rà soát lịch sử Git hiện tại (không in giá trị, chỉ vị trí) cho thấy các commit
sau từng chứa file cấu hình có giá trị credentials dạng plain text:

- Commit `543a53e` — `backend/.env` (các biến database/JWT/Turnstile/Google/
  Cloudinary/mail/news/translate).
- Commit `47c2226` — `frontend/.env` (`VITE_GOOGLE_CLIENT_ID`,
  `VITE_TURNSTILE_SITE_KEY` và API base URL).

Không viết lại lịch sử Git. Vì lịch sử vẫn còn, cần đổi toàn bộ credentials thật
từng nằm trong hai file này (mật khẩu DB/root, JWT secret, Turnstile secret,
Google OAuth client nếu cần, Cloudinary key/secret, mật khẩu ứng dụng mail, API key
news/translate) trước khi bật production. Kiểm tra lại bằng một lần quét lịch sử
có redact (chỉ báo commit/file/dòng, không in secret); secret scan trong CI chỉ quét
cây mã nguồn hiện tại/PR nên không bị chặn bởi lịch sử cũ.

## 7. Kiểm thử cục bộ đã chạy

Các kiểm tra đã thực hiện trên môi trường phát triển (chưa thay thế CI Linux thật):

- `frontend`: `npm run lint` đạt (chỉ warning có sẵn), `npm run build` đạt;
  `npm run test:e2e` đạt 3/3 smoke test (trang chủ, danh sách bất động sản, đăng
  nhập) với API mock và chặn request ra ngoài.
- `backend`: `mvnw.cmd -B verify` đạt 3/3 test với MariaDB 10.11 cục bộ, schema/seed
  fixture giả, kiểm tra context, kết nối DB, payload `/api/health` và nhánh 503 khi
  mất DB.
- Workflow: `actionlint 1.7.12` đạt cho `ci-deploy.yml` và `uptime.yml`;
  `shellcheck` đạt cho `deploy/release.sh`, `deploy/init.sh`.
- Docker: build thành công hai image `gdbds-backend`, `gdbds-web`; chạy thử stack
  Compose cô lập với fixture giả: `/`, `/api/health` (đúng `sha`), `/api/properties`,
  `/api/projects` trả 200; dừng DB trả 503 `status: ERROR`; khởi động lại DB và
  restart toàn bộ container phục hồi 200 và dữ liệu còn nguyên.
- `deploy/release.sh`: mô phỏng bằng Docker/curl giả lập cho kịch bản release sai
  SHA (health trả SHA cũ): deploy fail, tạo backup DB/uploads, tự rollback về
  release trước và kiểm tra lại thành công; release đúng cập nhật `current`/
  `previous`; SHA sai định dạng hoặc thiếu image bị từ chối trước khi đổi stack.
- Gitleaks 8.30.1 quét cây hiện tại theo đường dẫn tương đối (trong CI không có
  `.env` local) đạt với allowlist template/fixture; bản local có `.env` cố ý
  không commit nên sẽ bị cảnh báo nếu quét cả file local.
- Chưa kiểm tra được: deploy thật lên VPS/SSH host key/TLS/domain, secrets và
  credentials production (sẽ điền sau), cũng như lần chạy CI Linux đầu tiên trên
  GitHub. VPS cần được kiểm tra thực tế trước khi bật `DEPLOY_ENABLED=true`.
