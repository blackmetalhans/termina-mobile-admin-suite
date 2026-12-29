# Contributing

Thank you for helping improve **Termina Mobile Admin Debug Suite**!

## Hard Rules (Please Read First)
1. **No copyrighted game files:** Never commit APKs, decrypted game JSONs, sprites, audio, or fonts from *Fear & Hunger 2: Termina*. Only original code, SVG artwork, metadata/IDs, and local analysis scripts are allowed.
2. **No private keys or keystores:** Never commit `.keystore`, `.jks`, or personal save files.
3. **Keep it touch-friendly:** Interactive buttons inside `plugins/TerminaAdminDebug.js` should keep a comfortable tap size (`≥ 44px`) for Android screens.

## Local Validation
Before opening a pull request, run the same checks CI performs:

```bash
node --check plugins/TerminaAdminDebug.js
python -m py_compile scripts/datamine_scanner.py
```

## Pull Request Tips
- Mention whether you tested on Android WebView, desktop NW.js, or both.
- Note compatibility with `ABYSS_GrimoireMenu.js`, `TY_FnHHexenMenu.js`, and `TY_ModLoader.js` when editing `plugins/TerminaAdminDebug.js`.
- Update both `README.md` and `README.es.md` for user-facing changes.
