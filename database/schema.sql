-- ================================================
-- Schema: Sistema de Boletas de Inscripción
-- Database: PostgreSQL
-- ================================================

-- Limpiar tablas existentes (en orden de dependencias)
DROP TABLE IF EXISTS boletas_grupos CASCADE;
DROP TABLE IF EXISTS boletas CASCADE;
DROP TABLE IF EXISTS materias_grupos CASCADE;
DROP TABLE IF EXISTS materias CASCADE;
DROP TABLE IF EXISTS grupos CASCADE;
DROP TABLE IF EXISTS periodos CASCADE;
DROP TABLE IF EXISTS estudiantes CASCADE;

-- ================================================
-- Tabla: estudiantes
-- ================================================
CREATE TABLE estudiantes (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    registro VARCHAR(20) UNIQUE NOT NULL,
    telefono VARCHAR(20),
    creado_en TIMESTAMP DEFAULT NOW(),
    actualizado_en TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_estudiantes_registro ON estudiantes(registro);

-- ================================================
-- Tabla: materias
-- ================================================
CREATE TABLE materias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    nivel INTEGER NOT NULL DEFAULT 1,
    creado_en TIMESTAMP DEFAULT NOW()
);

-- ================================================
-- Tabla: grupos
-- ================================================
CREATE TABLE grupos (
    id SERIAL PRIMARY KEY,
    sigla VARCHAR(10) UNIQUE NOT NULL,
    creado_en TIMESTAMP DEFAULT NOW()
);

-- ================================================
-- Tabla: materias_grupos (relación materia-grupo con horario)
-- ================================================
CREATE TABLE materias_grupos (
    id SERIAL PRIMARY KEY,
    materia_id INTEGER NOT NULL REFERENCES materias(id) ON DELETE CASCADE,
    grupo_id INTEGER NOT NULL REFERENCES grupos(id) ON DELETE CASCADE,
    horario VARCHAR(100),
    creado_en TIMESTAMP DEFAULT NOW(),
    UNIQUE(materia_id, grupo_id)
);

CREATE INDEX idx_materias_grupos_materia ON materias_grupos(materia_id);
CREATE INDEX idx_materias_grupos_grupo ON materias_grupos(grupo_id);

-- ================================================
-- Tabla: periodos
-- ================================================
CREATE TABLE periodos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    fecha_desde DATE NOT NULL,
    fecha_hasta DATE NOT NULL,
    creado_en TIMESTAMP DEFAULT NOW()
);

-- ================================================
-- Tabla: boletas
-- ================================================
CREATE TABLE boletas (
    id SERIAL PRIMARY KEY,
    estudiante_id INTEGER NOT NULL REFERENCES estudiantes(id) ON DELETE CASCADE,
    periodo_id INTEGER NOT NULL REFERENCES periodos(id) ON DELETE CASCADE,
    estado VARCHAR(20) DEFAULT 'activo',
    fecha_registro TIMESTAMP DEFAULT NOW(),
    qr_token VARCHAR(64) UNIQUE NOT NULL,
    creado_en TIMESTAMP DEFAULT NOW(),
    actualizado_en TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_boletas_estudiante ON boletas(estudiante_id);
CREATE INDEX idx_boletas_periodo ON boletas(periodo_id);
CREATE INDEX idx_boletas_qr_token ON boletas(qr_token);

-- ================================================
-- Tabla: boletas_grupos (relación boleta-materia_grupo)
-- ================================================
CREATE TABLE boletas_grupos (
    boleta_id INTEGER NOT NULL REFERENCES boletas(id) ON DELETE CASCADE,
    materia_grupo_id INTEGER NOT NULL REFERENCES materias_grupos(id) ON DELETE CASCADE,
    creado_en TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (boleta_id, materia_grupo_id)
);

CREATE INDEX idx_boletas_grupos_boleta ON boletas_grupos(boleta_id);
CREATE INDEX idx_boletas_grupos_materia_grupo ON boletas_grupos(materia_grupo_id);

-- ================================================
-- Trigger: actualizar timestamp en estudiantes
-- ================================================
CREATE OR REPLACE FUNCTION update_actualizado_en()
RETURNS TRIGGER AS $$
BEGIN
    NEW.actualizado_en = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_estudiantes_actualizado
    BEFORE UPDATE ON estudiantes
    FOR EACH ROW
    EXECUTE FUNCTION update_actualizado_en();

CREATE TRIGGER trg_boletas_actualizado
    BEFORE UPDATE ON boletas
    FOR EACH ROW
    EXECUTE FUNCTION update_actualizado_en();

-- ================================================
-- Comentarios de tablas
-- ================================================
COMMENT ON TABLE estudiantes IS 'Estudiantes registrados en el sistema';
COMMENT ON TABLE materias IS 'Catálogo de materias disponibles';
COMMENT ON TABLE grupos IS 'Grupos/secciones disponibles (A, B, C, etc.)';
COMMENT ON TABLE materias_grupos IS 'Asignación de materias a grupos con horario';
COMMENT ON TABLE periodos IS 'Periodos académicos (semestres, gestiones)';
COMMENT ON TABLE boletas IS 'Boletas de inscripción de estudiantes';
COMMENT ON TABLE boletas_grupos IS 'Materias-grupo inscritas en cada boleta';

COMMENT ON COLUMN boletas.qr_token IS 'Token único para generar QR de WhatsApp';
