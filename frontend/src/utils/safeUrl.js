
export function safeExternalUrl(value) {

    if (
        typeof value !== "string"
        || !value.trim()
        || value.length > 2048
    ) {
        return "";
    }

    try {

        const url = new URL(value.trim());

        if (url.protocol !== "https:") {
            return "";
        }

        if (
            !url.hostname
            || url.username
            || url.password
        ) {
            return "";
        }

        return url.href;

    } catch {

        return "";
    }
}
