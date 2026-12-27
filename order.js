const outletEl = document.getElementById('outlet');
const distanceEl = document.getElementById('distance');
const resultEl = document.getElementById('result');

function syncDistanceLimit() {
    const maxKm = outletEl.value === 'outlet1' ? 5 : 10;
    distanceEl.max = String(maxKm);
    distanceEl.placeholder = `1 - ${maxKm} km`;
}

outletEl.addEventListener('change', syncDistanceLimit);
syncDistanceLimit();

document.getElementById('orderForm').addEventListener('submit', function (event) {
    event.preventDefault();

    const outlet = outletEl.value;
    const service = document.getElementById('service').value;
    const weight = Number(document.getElementById('weight').value);
    const distance = Number(distanceEl.value);
    const maxDistance = outlet === 'outlet1' ? 5 : 10;

    if (!Number.isFinite(weight) || weight < 1) {
        resultEl.className = 'status-msg error';
        resultEl.textContent = 'Minimal berat pakaian adalah 1 kg.';
        return;
    }

    if (!Number.isFinite(distance) || distance < 1) {
        resultEl.className = 'status-msg error';
        resultEl.textContent = 'Minimal jarak antar-jemput adalah 1 km.';
        return;
    }

    if (distance > maxDistance) {
        resultEl.className = 'status-msg error';
        resultEl.textContent = `Jarak melebihi batas ${outlet === 'outlet1' ? 'Outlet 1 (maks. 5 km)' : 'Outlet 2 (maks. 10 km)'}.`;
        return;
    }


    const estimatedSubtotal = Math.round(weight * 10000); 
    const freeShippingEligible =
        estimatedSubtotal >= 30000 &&
        distance <= 3 &&
        weight <= 5;

    const ratePerKm = 2000;
    const totalOngkir = freeShippingEligible ? 0 : Math.round(distance * ratePerKm);
    const platformCommission = Math.round(estimatedSubtotal * 0.1); // 10% komisi

    const payload = {
        outletLabel: outlet === 'outlet1' ? 'Outlet 1' : 'Outlet 2',
        serviceLabel: service === 'kg' ? 'Kiloan (Rp2.000/km)' : 'Satuan (Rp2.000/km)',
        weight,
        distance,
        estimatedSubtotal,
        freeShippingEligible,
        totalOngkir,
        platformCommission
    };

    localStorage.setItem('godry_order', JSON.stringify(payload));
    resultEl.className = 'status-msg ok';
    resultEl.textContent = 'Pesanan tersimpan, mengalihkan ke transaksi...';
    window.location.href = 'transaction.html';
});