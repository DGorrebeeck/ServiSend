import deepl

from app.core.config import settings

_translator: deepl.Translator | None = None


def get_translator() -> deepl.Translator:
    global _translator
    if _translator is None:
        _translator = deepl.Translator(settings.deepl_api_key)
    return _translator


async def translate_text(text: str, target_lang: str) -> str:
    translator = get_translator()
    result = translator.translate_text(text, target_lang=target_lang)
    return result.text
