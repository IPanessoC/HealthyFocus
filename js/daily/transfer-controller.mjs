import { parseProgress, serializeProgress } from './backup.mjs';

const exportButton = document.getElementById('exportProgress');
const importButton = document.getElementById('importProgress');
const fileInput = document.getElementById('progressFile');
const status = document.getElementById('transferStatus');

function showStatus(message) {
  status.textContent = message;
}

function exportProgress(getState) {
  let objectUrl;
  try {
    const blob = new Blob([serializeProgress(getState())], { type: 'application/json' });
    objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = `healthy-focus-${new Date().toISOString().slice(0, 10)}.json`;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
    showStatus('Copia de avance descargada.');
  } catch (error) {
    showStatus(`No se pudo exportar el avance: ${error.message}`);
  } finally {
    if (objectUrl) window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
}

async function importProgress(replaceState) {
  const file = fileInput.files?.[0];
  if (!file) return;
  if (file.size > 10 * 1024 * 1024) {
    showStatus('El archivo supera el límite de 10 MB.');
    fileInput.value = '';
    return;
  }

  try {
    const restored = parseProgress(await file.text());
    if (!window.confirm('Importar esta copia reemplazará el avance guardado en este navegador. ¿Continuar?')) {
      showStatus('Importación cancelada; el avance actual se conserva.');
      return;
    }
    if (replaceState(restored)) showStatus('Avance importado correctamente.');
    else showStatus('No se pudo guardar la copia importada; el avance actual se conserva.');
  } catch (error) {
    showStatus(`No se pudo importar el archivo: ${error.message}`);
  } finally {
    fileInput.value = '';
  }
}

export function initProgressTransfer({ getState, replaceState }) {
  exportButton.addEventListener('click', () => exportProgress(getState));
  importButton.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => importProgress(replaceState));
}
