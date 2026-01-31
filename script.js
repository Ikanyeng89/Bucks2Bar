// Month labels
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthKeys = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// Chart instance
let myChart = null;

// Load data from localStorage
function loadData() {
    const savedData = localStorage.getItem('bucks2bar-data');
    if (savedData) {
        try {
            const data = JSON.parse(savedData);
            
            // Load income data
            document.querySelectorAll('.income-input').forEach(input => {
                const month = input.getAttribute('data-month');
                if (data.income && data.income[month]) {
                    input.value = data.income[month];
                }
            });
            
            // Load expense data
            document.querySelectorAll('.expense-input').forEach(input => {
                const month = input.getAttribute('data-month');
                if (data.expenses && data.expenses[month]) {
                    input.value = data.expenses[month];
                }
            });
        } catch (error) {
            console.error('Error loading data:', error);
        }
    }
}

// Save data to localStorage
function saveData() {
    const data = {
        income: {},
        expenses: {}
    };
    
    // Collect income data
    document.querySelectorAll('.income-input').forEach(input => {
        const month = input.getAttribute('data-month');
        data.income[month] = input.value || '0';
    });
    
    // Collect expense data
    document.querySelectorAll('.expense-input').forEach(input => {
        const month = input.getAttribute('data-month');
        data.expenses[month] = input.value || '0';
    });
    
    localStorage.setItem('bucks2bar-data', JSON.stringify(data));
}

// Collect data for chart
function collectChartData() {
    const incomeData = [];
    const expenseData = [];
    
    monthKeys.forEach(monthKey => {
        const incomeInput = document.querySelector(`.income-input[data-month="${monthKey}"]`);
        const expenseInput = document.querySelector(`.expense-input[data-month="${monthKey}"]`);
        
        incomeData.push(parseFloat(incomeInput.value) || 0);
        expenseData.push(parseFloat(expenseInput.value) || 0);
    });
    
    return { incomeData, expenseData };
}

// Initialize chart
function initChart() {
    const ctx = document.getElementById('chartCanvas').getContext('2d');
    const { incomeData, expenseData } = collectChartData();
    
    if (myChart) {
        myChart.destroy();
    }
    
    myChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: months,
            datasets: [
                {
                    label: 'Income',
                    data: incomeData,
                    backgroundColor: 'rgba(25, 135, 84, 0.7)',
                    borderColor: 'rgba(25, 135, 84, 1)',
                    borderWidth: 1
                },
                {
                    label: 'Expenses',
                    data: expenseData,
                    backgroundColor: 'rgba(220, 53, 69, 0.7)',
                    borderColor: 'rgba(220, 53, 69, 1)',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                },
                tooltip: {
                    enabled: true,
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            label += 'R ' + context.parsed.y.toFixed(2);
                            return label;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return 'R ' + value.toFixed(0);
                        }
                    }
                }
            }
        }
    });
}

// Event listeners for input changes
document.querySelectorAll('.income-input, .expense-input').forEach(input => {
    input.addEventListener('input', function() {
        // Validate numeric input
        if (this.value && parseFloat(this.value) < 0) {
            this.value = 0;
        }
        saveData();
    });
});

// Clear all data
document.getElementById('clearAllBtn').addEventListener('click', function() {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
        document.querySelectorAll('.income-input, .expense-input').forEach(input => {
            input.value = '';
        });
        localStorage.removeItem('bucks2bar-data');
        if (myChart) {
            myChart.destroy();
            myChart = null;
        }
    }
});

// Update chart when switching to Chart tab
document.getElementById('chart-tab').addEventListener('shown.bs.tab', function() {
    initChart();
});

// Download chart as PNG
document.getElementById('downloadChartBtn').addEventListener('click', function() {
    if (!myChart) {
        alert('Please generate the chart first by switching to the Chart tab.');
        return;
    }
    
    // Get the chart as base64 image
    const imageUrl = myChart.toBase64Image();
    
    // Create a temporary link element
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `bucks2bar-chart-${new Date().toISOString().split('T')[0]}.png`;
    
    // Trigger the download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
});

// Load saved data on page load
window.addEventListener('DOMContentLoaded', function() {
    loadData();
});
