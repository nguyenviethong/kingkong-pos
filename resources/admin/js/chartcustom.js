q$ = jQuery;
var chartCus = function() {
	return {
		horizontalBar : function(chartData,idChart,titleText, labelShows){
			const options = {
					  type: 'horizontalBar',
					  data: chartData,
					  options: {
						  title: {
						      display: true,
						      text: titleText,
						      fontSize: 18
						  },
						  scales: {
						      xAxes: [{
						        ticks: {
						        	beginAtZero: true
						        }
						      }],
						      yAxes: [{
						        ticks: {
						        	beginAtZero: true
						        }
						      }]
						  },
						  plugins: {
					      tooltip: {
					        callbacks: {
					          title: () => ('Title')
					        }
					      }
					    },
					    tooltips: {
					    	enabled: true,
					        mode: 'index',
					        titleFont: {
					            size: 16
					        },
					        bodyFont: {
					            size: 14
					        },
					        callbacks: {
				                label: function(tooltipItem, data) {
				                	var dataset = data.datasets[tooltipItem.datasetIndex];
									var datasetLabel = dataset.label || '';
									return datasetLabel + ": " + dataset.data[tooltipItem.index].toLocaleString();
				                },
				                title: function(tooltipItem, data) {
				                    return labelShows[tooltipItem[0].index];
				                  }
				            }
				        }
					  }
					}
					const ctx = document.getElementById(idChart).getContext('2d');
					new Chart(ctx, options);
		}
	};
}();