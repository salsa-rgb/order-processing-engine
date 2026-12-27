import api from '../api.js';
import showToast from '../components/toast.js';

const TOTAL_ORDERS = 50;
const CONCURRENCY = 5;

export function renderFlashSale(container) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Flash Sale Simulator</h1>
        <p class="page-subtitle">Simulate concurrent customer checkouts and observe system performance.</p>
      </div>
    </div>

    <div class="card" style="border-color: rgba(245, 158, 11, 0.4); margin-bottom: 1.5rem;">
      <strong style="color: var(--accent-warning);">Local Testing Only</strong>
      <p style="color: var(--text-secondary); margin-top: 0.5rem;">
        This simulation creates up to 50 real test orders in PostgreSQL and queues
        processing jobs in Redis. These records are not automatically deleted.
      </p>
    </div>

    <div class="grid-2">
      <div class="card">
        <h3 style="margin-bottom: 1rem;">Simulation Configuration</h3>
        <div class="grid-2">
          <div>
            <div class="stat-label">Total Test Orders</div>
            <div class="stat-value">50</div>
          </div>
          <div>
            <div class="stat-label">Concurrent Requests</div>
            <div class="stat-value">5</div>
          </div>
        </div>
        <p style="color: var(--text-secondary); font-size: 0.85rem; margin: 1rem 0;">
          Five concurrent workers will submit ten orders each.
          Each order uses synthetic customer and product data.
        </p>
        <button id="btn-start-flash-sale" class="btn btn-warning" style="width: 100%;">
          ⚡ MULAI SIMULASI FLASH SALE
        </button>
      </div>

      <div class="card">
        <h3 style="margin-bottom: 1rem;">Simulation Progress</h3>
        <div class="grid-2">
          <div>
            <div class="stat-label">Successful</div>
            <div id="flash-success" class="stat-value" style="color: var(--accent-success);">0</div>
          </div>
          <div>
            <div class="stat-label">Failed</div>
            <div id="flash-failed" class="stat-value" style="color: var(--accent-danger);">0</div>
          </div>
        </div>
        <div class="stat-label" style="margin-top: 1rem;">Completed Requests</div>
        <div id="flash-progress-text">0 / 50</div>
        <div style="height: 10px; background: rgba(255,255,255,0.1); border-radius: 10px; margin-top: 0.5rem; overflow: hidden;">
          <div id="flash-progress-bar" style="height: 100%; width: 0%; background: var(--accent-success); transition: width 0.2s;"></div>
        </div>
        <p id="flash-status" style="color: var(--text-secondary); margin-top: 1rem;">
          Waiting for manual trigger.
        </p>
      </div>
    </div>

    <div class="card">
      <h3 style="margin-bottom: 0.75rem;">Simulation Log</h3>
      <pre id="flash-log" style="background: rgba(0,0,0,0.5); padding: 1rem; border-radius: var(--radius-sm); font-family: var(--font-mono); font-size: 0.8rem; color: #a7f3d0; max-height: 300px; overflow-y: auto; white-space: pre-wrap;">Ready. No requests have been sent.</pre>
    </div>
  `;

  setupFlashSale();
}

function setupFlashSale() {
  const button = document.getElementById('btn-start-flash-sale');
  const successEl = document.getElementById('flash-success');
  const failedEl = document.getElementById('flash-failed');
  const progressText = document.getElementById('flash-progress-text');
  const progressBar = document.getElementById('flash-progress-bar');
  const statusEl = document.getElementById('flash-status');
  const logEl = document.getElementById('flash-log');

  if (!button) return;

  button.addEventListener('click', async () => {
    const confirmed = window.confirm(
      'Start the local flash sale test? This will submit 50 real test orders (5 concurrent requests) to PostgreSQL and Redis. The records will remain in the database.'
    );

    if (!confirmed) return;

    button.disabled = true;
    button.textContent = 'Simulation Running...';
    statusEl.textContent = 'Sending test orders...';

    let success = 0;
    let failed = 0;
    let nextOrder = 0;
    const runId = `${Date.now()}`;
    const logs = [`[${new Date().toISOString()}] Flash sale simulation started.`];

    const updateProgress = () => {
      const completed = success + failed;
      successEl.textContent = success;
      failedEl.textContent = failed;
      progressText.textContent = `${completed} / ${TOTAL_ORDERS}`;
      progressBar.style.width = `${(completed / TOTAL_ORDERS) * 100}%`;
      logEl.textContent = logs.slice(-100).join('\n');
      logEl.scrollTop = logEl.scrollHeight;
    };

    async function worker() {
      while (true) {
        const orderNumber = nextOrder++;
        if (orderNumber >= TOTAL_ORDERS) return;

        const payload = {
          customer_name: `Flash Sale Test ${orderNumber + 1}`,
          customer_email: `flash-sale-${runId}-${orderNumber + 1}@example.com`,
          items: [{
            sku: 'FLASH-TEST-001',
            name: 'Flash Sale Test Product',
            price: 10000,
            quantity: 1
          }]
        };

        try {
          await api.createOrder(payload);
          success++;
          logs.push(`SUCCESS Order ${orderNumber + 1}: HTTP 201`);
        } catch (error) {
          failed++;
          logs.push(`FAILED Order ${orderNumber + 1}: ${error.message}`);
        }

        updateProgress();
      }
    }

    showToast('Flash sale simulation started: 50 test orders.', 'info');

    try {
      await Promise.all(
        Array.from({ length: CONCURRENCY }, () => worker())
      );

      statusEl.textContent = 'Simulation completed.';
      logs.push(`[${new Date().toISOString()}] Completed: ${success} successful, ${failed} failed.`);
      updateProgress();

      showToast(`Simulation completed: ${success} successful, ${failed} failed.`, failed ? 'warning' : 'success');
    } finally {
      button.disabled = false;
      button.textContent = '⚡ MULAI SIMULASI FLASH SALE';
    }
  });
}

export default renderFlashSale;
