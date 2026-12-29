BEGIN;

LOCK TABLE modelos, versiones_modelos IN SHARE ROW EXCLUSIVE MODE;

ALTER TABLE modelos ADD COLUMN IF NOT EXISTS version_counter INTEGER NOT NULL DEFAULT 0;
ALTER TABLE versiones_modelos ADD COLUMN IF NOT EXISTS version_number INTEGER;
ALTER TABLE versiones_modelos ADD COLUMN IF NOT EXISTS legacy_version VARCHAR(50);

WITH ordered AS (
    SELECT id, row_number() OVER (
        PARTITION BY modelo_id ORDER BY created_at ASC NULLS LAST, id ASC
    ) AS number
    FROM versiones_modelos
    WHERE modelo_id IS NOT NULL
)
UPDATE versiones_modelos AS version
SET legacy_version = version.version,
    version_number = ordered.number,
    version = 'v' || ordered.number
FROM ordered
WHERE version.id = ordered.id AND version.version_number IS NULL;

UPDATE modelos AS model
SET version_counter = GREATEST(model.version_counter, numbered.latest)
FROM (
    SELECT modelo_id, max(version_number) AS latest
    FROM versiones_modelos
    GROUP BY modelo_id
) AS numbered
WHERE model.id = numbered.modelo_id;

CREATE UNIQUE INDEX IF NOT EXISTS versiones_modelos_model_number
    ON versiones_modelos (modelo_id, version_number);

COMMIT;
