/**
 * Chart.js Visualization Functions
 * This file contains all chart creation and visualization-related functions
 */

// Generate distinct chart colors optimized for grouped bars
function generateColors(count) {
    const baseColors = [
        'rgba(54, 162, 235, 0.8)',   // Blue - Primary
        'rgba(255, 99, 132, 0.8)',   // Red/Pink - Secondary  
        'rgba(75, 192, 192, 0.8)',   // Teal - Tertiary
        'rgba(255, 206, 86, 0.8)',   // Yellow - Quaternary
        'rgba(153, 102, 255, 0.8)',  // Purple
        'rgba(255, 159, 64, 0.8)',   // Orange
        'rgba(199, 199, 199, 0.8)',  // Gray
        'rgba(83, 102, 255, 0.8)',   // Indigo
        'rgba(255, 99, 255, 0.8)',   // Magenta
        'rgba(99, 255, 132, 0.8)'    // Light Green
    ];
    
    const colors = [];
    for (let i = 0; i < count; i++) {
        colors.push(baseColors[i % baseColors.length]);
    }
    return colors;
}

// Create bar chart with grouped bars
function createBarChart(canvasId, selectedModels, selectedBenchmarks, useLogScale = false) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    
    // Create datasets - each benchmark becomes a separate dataset (bar group)
    const datasets = selectedBenchmarks.map((benchmark, idx) => {
        const data = selectedModels.map(model => 
            benchmarkData[model][benchmark] || 0
        );
        
        return {
            label: benchmark,
            data: data,
            backgroundColor: generateColors(selectedBenchmarks.length)[idx],
            borderColor: generateColors(selectedBenchmarks.length)[idx].replace('0.8', '1'),
            borderWidth: 2,
            borderRadius: 4, // Rounded corners for better appearance
            borderSkipped: false,
        };
    });

    return new Chart(ctx, {
        type: 'bar',
        data: {
            labels: selectedModels, // Models on x-axis
            datasets: datasets      // Each benchmark as a separate bar group
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: `Performance Comparison: ${selectedBenchmarks.length} Benchmarks × ${selectedModels.length} Models`,
                    font: { size: 16, weight: 'bold' }
                },
                legend: {
                    position: 'top',
                    labels: {
                        padding: 20,
                        usePointStyle: true,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        title: function(context) {
                            return `Model: ${context[0].label}`;
                        },
                        label: function(context) {
                            return `${context.dataset.label}: ${context.parsed.y.toFixed(1)}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: !useLogScale,
                    type: useLogScale ? 'logarithmic' : 'linear',
                    title: {
                        display: true,
                        text: 'Score',
                        font: { size: 14, weight: 'bold' }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'AI Models',
                        font: { size: 14, weight: 'bold' }
                    },
                    ticks: {
                        autoSkip: false,
                        maxRotation: 45,
                        minRotation: 45,
                        font: {
                            size: 11
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            },
            interaction: {
                mode: 'index',
                intersect: false,
            },
            // Enhanced bar spacing and grouping
            barPercentage: 0.8,
            categoryPercentage: 0.9
        }
    });
}

// Create radar chart
function createRadarChart(canvasId, selectedModels, selectedBenchmarks) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    
    const datasets = selectedModels.map((model, idx) => {
        const data = selectedBenchmarks.map(benchmark => 
            benchmarkData[model][benchmark] || 0
        );
        
        const color = generateColors(selectedModels.length)[idx];
        return {
            label: model,
            data: data,
            borderColor: color.replace('0.8', '1'),
            backgroundColor: color.replace('0.8', '0.2'),
            borderWidth: 2,
            pointBackgroundColor: color.replace('0.8', '1'),
            pointBorderColor: '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: color.replace('0.8', '1')
        };
    });

    return new Chart(ctx, {
        type: 'radar',
        data: {
            labels: selectedBenchmarks,
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Multi-dimensional Performance View',
                    font: { size: 16 }
                }
            },
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

// Create line chart for performance trends
function createLineChart(canvasId, selectedModels, selectedBenchmarks) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    
    const datasets = selectedModels.map((model, idx) => {
        const data = selectedBenchmarks.map(benchmark => 
            benchmarkData[model][benchmark] || null
        );
        
        const color = generateColors(selectedModels.length)[idx];
        return {
            label: model,
            data: data,
            borderColor: color.replace('0.8', '1'),
            backgroundColor: color,
            borderWidth: 3,
            fill: false,
            tension: 0.1,
            spanGaps: true
        };
    });

    return new Chart(ctx, {
        type: 'line',
        data: {
            labels: selectedBenchmarks,
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Performance Trends Across Benchmarks',
                    font: { size: 16 }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Score'
                    }
                }
            }
        }
    });
}

// Create scatter plot for correlation analysis
function createScatterChart(canvasId, selectedModels, benchmark1, benchmark2) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    
    const data = selectedModels.map(model => ({
        x: benchmarkData[model][benchmark1] || 0,
        y: benchmarkData[model][benchmark2] || 0,
        label: model
    })).filter(point => point.x > 0 && point.y > 0);

    return new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: `${benchmark1} vs ${benchmark2}`,
                data: data,
                backgroundColor: 'rgba(102, 126, 234, 0.6)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 2,
                pointRadius: 8,
                pointHoverRadius: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: `Correlation: ${benchmark1} vs ${benchmark2}`,
                    font: { size: 16 }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const point = context.raw;
                            return `${point.label}: (${point.x}, ${point.y})`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: benchmark1
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: benchmark2
                    }
                }
            }
        }
    });
}

// Calculate statistics
function calculateStats(selectedModels, selectedBenchmarks) {
    const stats = {
        totalDataPoints: 0,
        avgScore: 0,
        maxScore: 0,
        minScore: Infinity,
        bestModel: '',
        bestBenchmark: ''
    };

    let allScores = [];
    let modelAverages = {};
    let benchmarkAverages = {};

    selectedModels.forEach(model => {
        modelAverages[model] = 0;
        let count = 0;
        
        selectedBenchmarks.forEach(benchmark => {
            const score = benchmarkData[model][benchmark];
            if (score !== undefined) {
                allScores.push(score);
                modelAverages[model] += score;
                count++;
                
                if (!benchmarkAverages[benchmark]) {
                    benchmarkAverages[benchmark] = [];
                }
                benchmarkAverages[benchmark].push(score);
            }
        });
        
        if (count > 0) {
            modelAverages[model] /= count;
        }
    });

    stats.totalDataPoints = allScores.length;
    
    if (allScores.length > 0) {
        stats.avgScore = (allScores.reduce((a, b) => a + b, 0) / allScores.length).toFixed(1);
        stats.maxScore = Math.max(...allScores).toFixed(1);
        stats.minScore = Math.min(...allScores).toFixed(1);
        
        // Find best model
        let bestAvg = 0;
        Object.entries(modelAverages).forEach(([model, avg]) => {
            if (avg > bestAvg) {
                bestAvg = avg;
                stats.bestModel = model;
            }
        });
        
        // Find best benchmark (highest average)
        let bestBenchAvg = 0;
        Object.entries(benchmarkAverages).forEach(([benchmark, scores]) => {
            const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
            if (avg > bestBenchAvg) {
                bestBenchAvg = avg;
                stats.bestBenchmark = benchmark;
            }
        });
    }

    return stats;
}

// Toggle bar chart scale
function toggleBarScale() {
    const toggle = document.getElementById('barScaleToggle');
    toggle.classList.toggle('active');
    
    const selectedModels = getSelectedModels();
    const selectedBenchmarks = getSelectedBenchmarks();
    
    if (charts.barChart) {
        charts.barChart.destroy();
        charts.barChart = createBarChart('barChart', selectedModels, selectedBenchmarks, toggle.classList.contains('active'));
    }
}

// Create heatmap visualization (future enhancement)
function createHeatmap(canvasId, selectedModels, selectedBenchmarks) {
    // TODO: Implement heatmap using Chart.js matrix or custom implementation
    console.log('Heatmap functionality - coming soon!');
}

// Create bubble chart (future enhancement)
function createBubbleChart(canvasId, selectedModels, xBenchmark, yBenchmark, sizeBenchmark) {
    // TODO: Implement bubble chart for multi-dimensional analysis
    console.log('Bubble chart functionality - coming soon!');
}

// Export functions for use in other files
window.ChartFunctions = {
    generateColors,
    createBarChart,
    createRadarChart,
    createLineChart,
    createScatterChart,
    calculateStats,
    toggleBarScale,
    createHeatmap,
    createBubbleChart
}; 