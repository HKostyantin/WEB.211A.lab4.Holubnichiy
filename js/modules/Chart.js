const PALETTE = {
    fill: [
        'rgba(46,128,229,0.72)',
        'rgba(255,155,0,0.72)',
        'rgba(39,174,96,0.72)',
        'rgba(231,76,60,0.72)',
        'rgba(155,89,182,0.72)',
    ],
    border: ['#2e80e5','#ff9b00','#27ae60','#e74c3c','#9b59b6']
};

function aggregateByType(items) {
    const map = {};
    items.forEach(item => {
        if (!map[item.type]) map[item.type] = { count: 0, total: 0 };
        map[item.type].count++;
        map[item.type].total += item.price;
    });
    return Object.entries(map).map(([type, d]) => ({
        type,
        count:  d.count,
        total:  +d.total.toFixed(2),
        avg:    +(d.total / d.count).toFixed(2)
    }));
}
let chartInstance = null;
let currentType   = 'pie';
let currentMetric = 'count';

const metricLabel = {
    count: 'Кількість позицій',
    avg:   'Середня ціна (грн)',
    total: 'Сума цін (грн)'
};

function buildChartConfig(type, data, metric) {
    const labels  = data.map(d => d.type);
    const values  = data.map(d => d[metric]);
    const fills   = labels.map((_, i) => PALETTE.fill[i % PALETTE.fill.length]);
    const borders = labels.map((_, i) => PALETTE.border[i % PALETTE.border.length]);

    const dataset = {
        label: metricLabel[metric],
        data: values,
        backgroundColor: fills,
        borderColor: borders,
        borderWidth: 2,
        tension: 0.35,
        fill: false,
        pointRadius: 6,
        pointHoverRadius: 9,
        maxBarThickness: 80
    };

    return {
        type: type,
        data: { labels, datasets: [dataset] },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            animation: { duration: 600 },
            plugins: {
                legend: {
                    display: true,
                    position: type === 'pie' ? 'right' : 'top'
                },
                tooltip: {
                    callbacks: {
                        label: ctx => {
                            const val = ctx.parsed.y ?? ctx.parsed;
                            return metric === 'count' ? ` ${val} поз.` : ` ${val} грн`;
                        }
                    }
                }
            },
            scales: type === 'pie' ? {} : {
                y: { beginAtZero: true },
                x: { grid: { display: false } }
            }
        }
    };
}

function renderChart() {
    //window.updateChart(visibleItems)
    //myChart.update()
    //const data   = aggregateByType(menu); 
    const data   = aggregateByType(visibleItems);
    const config = buildChartConfig(currentType, data, currentMetric);

    if (chartInstance) {
        chartInstance.destroy(); 
    }
    const ctx = document.getElementById('chartCanvas');
    chartInstance = new Chart(ctx, config);
}


document.querySelectorAll('.chart-type-btn').forEach(btn => {
    btn.addEventListener('click', function () {
        document.querySelectorAll('.chart-type-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentType = this.dataset.chart;
        renderChart(); 
    });
});

document.getElementById('metricSelect').addEventListener('change', function () {
    currentMetric = this.value;
    renderChart();
});

renderChart();