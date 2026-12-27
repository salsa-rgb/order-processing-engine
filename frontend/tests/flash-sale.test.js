import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('../src/api.js', () => ({
  default: {
    createOrder: vi.fn()
  }
}));

vi.mock('../src/components/toast.js', () => ({
  default: vi.fn()
}));

import api from '../src/api.js';
import showToast from '../src/components/toast.js';
import renderFlashSale from '../src/pages/flash-sale.js';

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('Flash Sale page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
    document.body.innerHTML = '<main id="main-content"></main>';
    renderFlashSale(document.getElementById('main-content'));
  });

  it('merender konfigurasi dan tombol simulasi', () => {
    expect(document.querySelector('h1').textContent).toBe('Flash Sale Simulator');
    expect(document.getElementById('btn-start-flash-sale')).not.toBeNull();
    expect(document.getElementById('flash-progress-text').textContent).toBe('0 / 50');
  });

  it('membatalkan simulasi jika user menolak konfirmasi', async () => {
    vi.stubGlobal('confirm', vi.fn(() => false));

    document.getElementById('btn-start-flash-sale').click();
    await flush();

    expect(api.createOrder).not.toHaveBeenCalled();
    expect(document.getElementById('btn-start-flash-sale').disabled).toBe(false);
  });

  it('mengirim 50 test order dengan maksimal 5 worker', async () => {
    vi.stubGlobal('confirm', vi.fn(() => true));
    api.createOrder.mockResolvedValue({ data: { id: 1 } });

    document.getElementById('btn-start-flash-sale').click();
    await flush();

    expect(api.createOrder).toHaveBeenCalledTimes(50);
    expect(document.getElementById('flash-success').textContent).toBe('50');
    expect(document.getElementById('flash-failed').textContent).toBe('0');
    expect(document.getElementById('flash-progress-text').textContent).toBe('50 / 50');
    expect(document.getElementById('btn-start-flash-sale').disabled).toBe(false);
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('50 successful'),
      'success'
    );
  });

  it('mencatat kegagalan ketika API menolak order', async () => {
    vi.stubGlobal('confirm', vi.fn(() => true));
    api.createOrder.mockRejectedValue(new Error('server unavailable'));

    document.getElementById('btn-start-flash-sale').click();
    await flush();

    expect(api.createOrder).toHaveBeenCalledTimes(50);
    expect(document.getElementById('flash-failed').textContent).toBe('50');
    expect(document.getElementById('flash-progress-text').textContent).toBe('50 / 50');
    expect(document.getElementById('flash-log').textContent).toContain('server unavailable');
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('0 successful, 50 failed'),
      'warning'
    );
  });
});
