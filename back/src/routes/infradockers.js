import express from "express";
import { exec } from "child_process";
import util from "util"; 

const router = express.Router();
const execPromise = util.promisify(exec);

router.get('/docker-stats', async (req, res) => {
    try {
        console.log("Intentando leer Docker..."); 

        // 1. Obtener lista de todos los contenedores
        const { stdout: psOut } = await execPromise('docker ps -a --format "{{json .}}"');
        const { stdout: statsOut } = await execPromise('docker stats --no-stream --format "{{json .}}"');

        const parseDockerOutput = (output) => {
            if (!output) return [];
            return output.trim().split('\n').map(line => {
                try { return JSON.parse(line); } catch (e) { return null; }
            }).filter(item => item !== null);
        };

        const containers = parseDockerOutput(psOut);
        const stats = parseDockerOutput(statsOut);

        const finalData = containers.map(c => {
            const stat = stats.find(s => s.Name === c.Names || s.ID === c.ID) || {};
            
            let simpleStatus = 'stopped';
            if (c.Status.includes('Up')) simpleStatus = 'running';
            if (c.Status.includes('Exited')) simpleStatus = 'exited';

            return {
                id: c.ID,
                name: c.Names,
                image: c.Image,
                status: simpleStatus,
                port: c.Ports || '-',
                cpu: stat.CPUPerc || '0.00%',
                mem: stat.MemUsage ? stat.MemUsage.split('/')[0].trim() : '0MB',
                uptime: c.Status
            };
        });

        console.log("Datos Docker obtenidos:", finalData.length); 
        res.json({ ok: true, data: finalData });

    } catch (error) {
        console.error("Error FATAL Docker:", error); 
        res.status(500).json({ ok: false, msg: "Error leyendo Docker daemon", error: error.message });
    }
});

export default router;