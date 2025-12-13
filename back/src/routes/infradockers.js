const express = require('express');
const router = express.Router();
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

router.get('/docker-stats', async (req, res) => {
    try {
        // 1. Obtener lista de todos los contenedores (incluidos los detenidos)
        const { stdout: psOut } = await execPromise('docker ps -a --format "{{json .}}"');
        
        // 2. Obtener estadísticas de recursos (solo de los que corren)
        // Nota: --no-stream es vital para obtener una "foto" instantánea y no un flujo eterno
        const { stdout: statsOut } = await execPromise('docker stats --no-stream --format "{{json .}}"');

        // Parseamos la salida (Docker devuelve objetos JSON separados por saltos de línea)
        const parseDockerOutput = (output) => {
            if (!output) return [];
            return output.trim().split('\n').map(line => {
                try { return JSON.parse(line); } catch (e) { return null; }
            }).filter(item => item !== null);
        };

        const containers = parseDockerOutput(psOut);
        const stats = parseDockerOutput(statsOut);

        // 3. Fusionamos los datos
        const finalData = containers.map(c => {
            // Buscamos si hay stats para este contenedor
            const stat = stats.find(s => s.Name === c.Names || s.ID === c.ID) || {};
            
            // Limpiamos el status para que sea 'running' o 'exited'
            let simpleStatus = 'stopped';
            if (c.Status.includes('Up')) simpleStatus = 'running';
            if (c.Status.includes('Exited')) simpleStatus = 'exited';

            return {
                id: c.ID,
                name: c.Names,
                image: c.Image,
                status: simpleStatus,
                port: c.Ports || '-',
                // Si está corriendo, usamos los datos de stats, si no, 0
                cpu: stat.CPUPerc || '0.00%',
                mem: stat.MemUsage ? stat.MemUsage.split('/')[0].trim() : '0MB',
                uptime: c.Status
            };
        });

        res.json({ ok: true, data: finalData });

    } catch (error) {
        console.error("Error Docker:", error);
        res.status(500).json({ ok: false, msg: "Error leyendo Docker daemon" });
    }
});

module.exports = router;