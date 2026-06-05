const IVA_VALOR = 0.16;

function formatearMoneda(valor) {
    return '$' + valor.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function calcularSimulacion() {
    const cliente = document.getElementById('cliente').value.trim();
    const monto = parseFloat(document.getElementById('monto').value);
    const comisionPorcentaje = parseFloat(document.getElementById('comision').value);
    const plazoMeses = parseInt(document.getElementById('plazo').value);
    const tasaAnual = parseFloat(document.getElementById('tasa').value) / 100;

    if (!cliente) {
        alert("Por favor, ingrese el nombre del cliente");
        return null;
    }

    if (isNaN(monto) || monto <= 0) {
        alert("Ingrese un monto válido mayor a 0");
        return null;
    }

    if (isNaN(comisionPorcentaje) || comisionPorcentaje < 0) {
        alert("Ingrese una comisión válida");
        return null;
    }

    if (isNaN(tasaAnual) || tasaAnual <= 0) {
        alert("Ingrese una tasa de interés válida");
        return null;
    }

    const comisionApertura = monto * (comisionPorcentaje / 100);
    const totalFinanciar = monto + comisionApertura;
    const amortizacionCapital = totalFinanciar / plazoMeses;
    const tasaMensual = tasaAnual / 12;

    let saldo = totalFinanciar;
    let tabla = [];
    let totalPagos = 0, totalIntereses = 0, totalIVA = 0;

    for (let i = 1; i <= plazoMeses; i++) {
        const interes = saldo * tasaMensual;
        const ivaInteres = interes * IVA_VALOR;
        const pago = amortizacionCapital + interes + ivaInteres;

        tabla.push({
            periodo: i,
            pago: pago,
            interes: interes,
            iva: ivaInteres,
            amortizacion: amortizacionCapital,
            saldo: saldo - amortizacionCapital
        });

        totalPagos += pago;
        totalIntereses += interes;
        totalIVA += ivaInteres;
        saldo -= amortizacionCapital;
    }

    const montoTotalConIntereses = monto + totalIntereses + totalIVA + comisionApertura;
    const cat = ((totalIntereses + totalIVA + comisionApertura) / monto) * 100;

    return {
        cliente,
        monto,
        comisionApertura,
        totalFinanciar,
        plazoMeses,
        tasaAnual: tasaAnual * 100,
        cat: cat.toFixed(2),
        tabla,
        totalPagos,
        totalIntereses,
        totalIVA,
        montoTotalConIntereses
    };
}

function mostrarResumen(data) {
    const resumenDiv = document.getElementById('resumen');
    resumenDiv.innerHTML = `
        <strong> Cliente:</strong> ${data.cliente}<br><br>
        <strong> Monto Autorizado:</strong> ${formatearMoneda(data.monto)}<br>
        <strong> Comisión por Apertura (con IVA):</strong> ${formatearMoneda(data.comisionApertura)}<br>
        <strong> Total a Financiar:</strong> ${formatearMoneda(data.totalFinanciar)}<br>
        <strong> Plazo:</strong> ${data.plazoMeses} meses<br>
        <strong> Tasa de Interés Anual:</strong> ${data.tasaAnual.toFixed(2)}%<br>
        <strong> CAT (Anual Total):</strong> ${data.cat}%<br>
        <hr style="margin: 10px 0; border-color: #cbd5e1;">\
        <strong> Total a pagar:</strong> ${formatearMoneda(data.totalPagos)}<br>
        <strong> Total Intereses + IVA:</strong> ${formatearMoneda(data.totalIntereses + data.totalIVA)}<br>
        <strong> Costo total del crédito:</strong> ${formatearMoneda(data.montoTotalConIntereses)}
    `;
    document.getElementById('cat').value = `${data.cat}%`;
}

function mostrarTabla(data, frecuencia) {
    const tbody = document.querySelector('#tabla-amortizacion tbody');
    tbody.innerHTML = '';

    let periodos = [...data.tabla];
    
    if (frecuencia === 'quincenal') {
        periodos = periodos.flatMap(p => {
            const pagoQuincena = p.pago / 2;
            const interesQuincena = p.interes / 2;
            const ivaQuincena = p.iva / 2;
            const amortQuincena = p.amortizacion / 2;
            return [
                { 
                    ...p, 
                    periodo: `${p.periodo}ª (1/2)`, 
                    pago: pagoQuincena, 
                    interes: interesQuincena, 
                    iva: ivaQuincena, 
                    amortizacion: amortQuincena, 
                    saldo: p.saldo + amortQuincena 
                },
                { 
                    ...p, 
                    periodo: `${p.periodo}ª (2/2)`, 
                    pago: pagoQuincena, 
                    interes: interesQuincena, 
                    iva: ivaQuincena, 
                    amortizacion: amortQuincena, 
                    saldo: p.saldo 
                }
            ];
        });
    } else if (frecuencia === 'semanal') {
        const semanasPorMes = 4.33;
        periodos = periodos.flatMap(p => {
            const pagoSemana = p.pago / semanasPorMes;
            const interesSemana = p.interes / semanasPorMes;
            const ivaSemana = p.iva / semanasPorMes;
            const amortSemana = p.amortizacion / semanasPorMes;
            return Array.from({ length: Math.floor(semanasPorMes) }, (_, i) => ({
                ...p,
                periodo: `${p.periodo}m - Sem ${i + 1}`,
                pago: pagoSemana,
                interes: interesSemana,
                iva: ivaSemana,
                amortizacion: amortSemana,
                saldo: p.saldo - (i === Math.floor(semanasPorMes) - 1 ? 0 : amortSemana)
            }));
        });
    }

    if (periodos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">No hay datos para mostrar</td></tr>';
        return;
    }

    periodos.forEach(row => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="text-align:center">${row.periodo}</td>
            <td>${formatearMoneda(row.pago)}</td>
            <td>${formatearMoneda(row.interes)}</td>
            <td>${formatearMoneda(row.iva)}</td>
            <td>${formatearMoneda(row.amortizacion)}</td>
            <td>${formatearMoneda(Math.max(0, row.saldo))}</td>
        `;
        tbody.appendChild(tr);
    });
}

document.getElementById('btn-tabla').addEventListener('click', () => {
    const data = calcularSimulacion();
    if (data) {
        mostrarResumen(data);
        const frecuencia = document.getElementById('frecuencia').value;
        mostrarTabla(data, frecuencia);
    }
});

document.getElementById('btn-limpiar').addEventListener('click', () => {
    document.getElementById('cliente').value = '';
    document.getElementById('monto').value = '150000';
    document.getElementById('comision').value = '3';
    document.getElementById('plazo').value = '48';
    document.getElementById('tasa').value = '34';
    document.getElementById('cat').value = '';
    document.getElementById('resumen').innerHTML = '';
    document.querySelector('#tabla-amortizacion tbody').innerHTML = '<tr><td colspan="6" style="text-align:center">Presiona "Ver Tabla" para generar</td></tr>';
    document.getElementById('frecuencia').value = 'mensual';
});