# Isolated WordPress environments

The Compose project is explicitly named `recipe_block_modernization`. All database files, WordPress files, uploads, logs, and generated runtime state are stored below the ignored `.runtime/` directory in this repository. No production directory, database, network, or Docker volume is mounted.

- Stable: WordPress 7.0.2, PHP 8.5, <http://localhost:8791>
- Trunk smoke test: the latest nightly WordPress build, PHP 8.5, <http://localhost:8792>
- Local-only administrator: `admin` / `local-test-only`

From the repository root:

```powershell
./environment/bootstrap.ps1 -Target stable
./environment/bootstrap.ps1 -Target trunk
docker compose down
```

Use `docker compose down` to stop services. The ignored `.runtime/` directory intentionally retains only this project's disposable state so runs are reproducible without touching other WordPress environments.

For compatibility baselines, `RECIPE_BLOCK_PATH` can point to a copied plugin snapshot inside this repository. It must never point at the production plugin directory because the Compose mount is part of the disposable test boundary.
