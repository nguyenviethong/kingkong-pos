(function() {
	'use strict';
	angular.element(window).on('load', function() {
		openDBAd();
		// Code to be executed
	});
	var app = angular.module('managerOrderNCCOffline',['ui.bootstrap','angularjsToast','ngStorage']);
	app.filter('startFrom', function () {
	    return function (input, start) {
	        if (!input || !input.length) {
	            return [];
	        }
	        start = +start; // parse to int
	        return input.slice(start);
	    };
	});
	
	app.controller('managerOrderNCCOfflineController',
			['$scope','$window','$http','$q','$sce','$document','toast','$timeout','$sessionStorage','$interval','$filter',
			 function($scope,$window,$http,$q,$sce,$document,toast,$timeout,$sessionStorage,$interval,$filter) {
		
		function updateTime() {
			$scope.currentTime = new Date();
		}
		// Update the time every second
		$interval(updateTime, 1000);
		
		var accessToken = null;
		var prefixUrlAPI = '/kiot/api/data/';
		var prefixToken = 'Bearer ';
		var suffixContentType = 'application/json; charset=utf-8';
		var userCheck = null;
		
		$scope.orderSuppliers = [];
		$scope.productsSearch = [];
		$scope.productSearchItem = null;
		$scope.pageSize = 40; // Adjust the number of items per page
        $scope.currentPage = 0;
        $scope.orderSupplierCustomFilter= '';
        $scope.title = 'ĐẶT HÀNG NHÀ CUNG CẤP';
     // Initially, no sorting Initially, sorting in ascending
		// order
        $scope.sortColumn = '';
        
        var status0 = 'Chưa xác nhận';
        var status1 = 'Đã xác nhận';
        var status2 = 'Đã đặt hàng';
        var status3 = 'Hoàn thành';
        var status4 = 'NCC giao thiếu';
        var headerKiotLix = null;
        var maxResults = 20;
        
        // tìm kiếm
        $scope.orderSupplierCodeSearch = null;
        $scope.fromDateSearch = new Date();
     // Subtract 7 days from fromDateSearch
        $scope.fromDateSearch.setDate($scope.fromDateSearch.getDate() - 7);
        $scope.toDateSearch = new Date();
        
        $scope.format = 'dd/MM/yyyy';
        /* $scope.orderSupplierTotalPages = []; */
        
		/* tải chi nhánh */
		angular.element(document).ready(function() {
			$timeout(function() {
				// đăng nhập hệ thống
				accessToken = utilityLib.findToken();
				headerKiotLix = utilityLib.getCookie('hdkl');
				var accountDTOCheck = utilityLib.findAccount();
				if(accessToken === undefined || accessToken === null || accountDTOCheck == undefined || accountDTOCheck == null){
					var msg = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!';
					utilityLib.dialogErrMsg(msg);
					return;
				}
				accessToken = prefixToken + accessToken;
				$http.get(prefixUrlAPI + 'account/info',{
					headers: {
						'Content-Type' : suffixContentType,
						'Authorization': accessToken
				    }
				  })
			      .then(function(response) {
			        var data = response.data.data;
			        userCheck = data;
			        var userName = accountDTOCheck.userName;
					if(userCheck == null){
						utilityLib.dialogErrMsg('Thông tin tài khoản không đúng. Vui lòng đăng nhập lại!');
						return;
					}
					
					if (userCheck !== userName) {
						utilityLib.dialogErrMsg('Thông tin tài khoản và mã bảo mật không đúng. Vui lòng đăng nhập lại!');
						return;
					}
					// tải dữ liệu ban đầu
					$scope.searchItem();					
			      })
			      .catch(function(error) {
			        // Handle any errors that occurred during the API call
			    	  var errMsg = error.data.msg;
			    	  console.log('Error:' + errMsg);
			    	  utilityLib.dialogErrMsg(errMsg);
			    	  return;
			    });
			}, 200);
		 });
		
		$scope.sortData = function(column) {
            if ($scope.sortColumn === column) {
                $scope.reverse = !$scope.reverse;
            } else {
                $scope.sortColumn = column;
                $scope.reverse = false;
            }
        };

        $scope.getSortIcon = function(column) {
            if ($scope.sortColumn === column) {
                return $scope.reverse ? '▼' : '▲';
            }
            return '';
        };
		$scope.customFilter = function (item) {
		    var searchString = convertViToEn($scope.orderSupplierCustomFilter.toLowerCase()).replace(/đ/g, 'd');
		    var concatenatedValues = (item.code + item.createdDate + item.supplierCode +  convertViToEn(item.supplierName) + convertViToEn(item.statusStr)).toLowerCase().replace(/đ/g, 'd');
		    return concatenatedValues.includes(searchString);
		};
		$scope.fromDatePopup = {
			opened: false
		};
		$scope.toDatePopup = {
			opened: false
		};
		$scope.dateOptions = {
			    
		};
		$scope.fromDateOpen = function() {
		    $scope.fromDatePopup.opened = true;
		};
		$scope.toDateOpen = function() {
		    $scope.toDatePopup.opened = true;
		};
		
		$scope.setDate = function(year, month, day) {
		    $scope.fromDateSearch = new Date(year, month, day);
		};

		$scope.searchItem = function() {
			utilityLib.showDialog();
			$scope.orderSuppliers = [];
			// tải dữ liệu ban đầu
			var pageSize = 1000;
			var pageIndex = 0;
			var orderSupplierCodeSearch = $scope.orderSupplierCodeSearch;
			
			var fromDateSearch = utilityLib.convertDateToString($scope.fromDateSearch);
			var toDateSearch = utilityLib.convertDateToString($scope.toDateSearch);
			var statusSearch = 9;
			var seenSearch = 2;
			var productId = null;
			if($scope.productSearchItem !== null && $scope.productSearchItem !== ''){
				if($scope.productSearchItem.id !== undefined && $scope.productSearchItem.id !== null){
					productId = $scope.productSearchItem.id;
				}else{
					productId = -1;
				}
			}
			utilityDongBo.orderSuppliersLoad(pageSize,pageIndex,orderSupplierCodeSearch,fromDateSearch,statusSearch,seenSearch,toDateSearch,productId);
			utilityLib.closeDialog();
		};
		$scope.completeSanPhams = function(query, event) {
		    // Clear the existing autocomplete suggestions
		    // Check if the query length is greater than 3
		    if (query.length > 3) {
		        // Show a loading dialog (assuming utilityLib.showDialog() does
				// that)
		        utilityLib.showDialog();

		        // Process the query (converting to lowercase, removing
				// diacritics, etc.)
		        var productSearchText = convertViToEn(query.toLowerCase()).replace(/đ/g, 'd');
		        
		     // Check if the data is already present in $scope.productsSearch
			    var pattern = "(.*)";
		        var searchTextArr = productSearchText.split(" ");
		        for (var i = 0; i < searchTextArr.length; i++) {
		        	pattern += searchTextArr[i] + "(.*)";
		        }
		        pattern = new RegExp(pattern.toLowerCase(), "g");
		        var productLixsFilter = $scope.productsSearch.filter(function(option) {
			    	try {
			            var normalizedTenHang = option.tenhang;
			            try {
			                normalizedTenHang = convertViToEn(option.tenhang).toLowerCase();
			            } catch (e) {
			            }
			            return option.codekiot.toLowerCase().match(pattern) || normalizedTenHang.match(pattern);
			        } catch (e) {
			            return false;
			        }
				}).slice(0, maxResults);
		        if (productLixsFilter !== undefined && productLixsFilter.length > 0) {
		        	utilityLib.closeDialog();
		        	// Data found locally, return it immediately
		            return productLixsFilter;
		        }else{
		        	// Send an HTTP GET request to fetch autocomplete
					// suggestions
			        return $http.get(prefixUrlAPI + 'danhMuc/sanPham/complete', {
			            params: {
			                searchText: productSearchText,
			                pageSize: 100,
			                pageIndex: 1
			            },
			            headers: {
			                'Content-Type': suffixContentType,
			                'Authorization': accessToken,
			                'hdkl': headerKiotLix
			            }
			        }).then(function(response) {
			            // Handle the successful response
			            var data = response.data.data;
			            
			         // Check for duplicates before updating the autocomplete
						// suggestions
			            data.forEach(function(item) {
			                if (!$scope.productsSearch.some(existingItem => existingItem.id === item.id)) {
			                    // Add the item to $scope.productsSearch if it's
								// not
								// already present
			                    $scope.productsSearch.push(item);
			                }
			            });

			            // Close the loading dialog
			            utilityLib.closeDialog();
			            
			            // Return the data for typeahead
			            return data;
			        }).catch(function(error) {
			            // Handle errors (log the error and close the loading
						// dialog)
			            var errMsg = error.data.msg;
			            console.log('Error: ' + errMsg);
			            utilityLib.closeDialog();
			            
			            // Return an empty array to typeahead
			            return [];
			        });
		        }
		    } else {
		        // Return an empty array if the query length is not greater than
				// 3
		        return [];
		    }
		};
		
		// Function to handle item selection
	    $scope.onItemSelectedProduct = function(item) {
	        // Handle the selected item (optional)
	        console.log('Selected item:', item);
	    };
		
		/*
		 * $scope.exportToExcel = function() { // Define custom columns var
		 * columns = [ { header: "ID", key: "id" }, { header: "Mã", key: "code" }, {
		 * header: "Ngày tạo", key: "createdDate" }, // Add more columns as
		 * needed ];
		 * 
		 * var ws = XLSX.utils.json_to_sheet($scope.orderSuppliers,{ header:
		 * columns }); var wb = XLSX.utils.book_new();
		 * XLSX.utils.book_append_sheet(wb, ws, "DH-NCC");
		 * 
		 * generate an XLSX file var dateStrExport =
		 * utilityLib.convertDateToString(new Date()); var fileNameOut =
		 * 'dh-ncc'+dateStrExport+".xlsx"; var wbout = XLSX.write(wb,
		 * {bookType:'xlsx', type:'array'}); saveAs(new
		 * Blob([wbout],{type:"application/octet-stream"}), fileNameOut); };
		 */

		
			
// fetchDataFromIndexedDB('chuongTrinhKhuyenMaiDetail').then(function(data) {
// $scope.chuongTrinhKhuyenMaiDetails = JSON.parse(data);
// console.log('loadChuongTrinhKhuyenMaiDetail');
// }).catch(function(error) {
// console.error(error);
// });
// function loadProduct(){
// fetchDataFromIndexedDB('productlix').then(function(data) {
// $scope.data = JSON.parse(data);
// console.log('loadProduct');
// }).catch(function(error) {
// console.error(error);
// });
// }
//				
// function loadPriceBookDetail(){
// fetchDataFromIndexedDB('priceBookDetail').then(function(data) {
// priceBookDetailsSearch = JSON.parse(data);
// console.log('loadPriceBookDetail');
// }).catch(function(error) {
// console.error(error);
// });
// }
//					
// function loadPriceBook(){
// fetchDataFromIndexedDB('priceBook').then(function(data) {
// $scope.priceBooks = JSON.parse(data);
// console.log('loadPriceBook');
// }).catch(function(error) {
// console.error(error);
// });
// }
//					
//					
// function loadCustomer(){
// fetchDataFromIndexedDB('customer').then(function(data) {
// $scope.customers = JSON.parse(data);
// console.log('loadCustomer');
// }).catch(function(error) {
// console.error(error);
// });
// }
	var utilityDongBo = function() {
		return {
			orderSuppliersLoad:function (pageSize,pageIndex,orderSupplierCodeSearch,fromDateSearch,statusSearch,seenSearch,toDateSearch,productId){
				var deferred = $q.defer();
				$http.get(prefixUrlAPI+'orderSupplier',{
					params: {
					      pageSize: pageSize,
					      pageIndex: pageIndex,
					      fromDate: fromDateSearch,
					      code:orderSupplierCodeSearch,
					      status:statusSearch,
					      seen:seenSearch,
					      toDate:toDateSearch,
					      productId:productId
					    },
					    headers: {
					    	'Content-Type': suffixContentType,
					        'Authorization': accessToken,
					        'hdkl':headerKiotLix
					    }
				  }).then(function(response) {
			        // Handle the successful response
			        var data = response.data.data;
			        data.filter(function(option) {
					    try {
					    	$scope.orderSuppliers.push(option);
						} catch (e) {
						}
					});
			     // All promises have resolved
					// Assign index to each item
					angular.forEach($scope.orderSuppliers, function(item, index) {
			        	// Adding 1 to start indexing from 1
			            item.index = index + 1;
			            item.statusStr = (item.status == 0) ? status0 : (item.status == 1) ? status1 : (item.status == 2) ? status2 : (item.status == 3) ? status3 : status4;
			        });
					$scope.filteredData = $scope.orderSuppliers;
					 // Watch for changes in the custom filter and update
						// filteredData accordingly
				    $scope.$watch('orderSupplierCustomFilter', function(newFilter, oldFilter) {
				        $scope.filteredData = $filter('filter')($scope.orderSuppliers, $scope.customFilter);
				        $scope.currentPage = 0; // Reset current page when
				    });
				 // Function to calculate the total number of pages
					// Function to get the current page range
				    var currentPage = 0;
				    $scope.currentPageRange = function() {
				        currentPage = $scope.currentPage + 1;
				        var totalPages = Math.ceil($scope.filteredData.length / $scope.pageSize);
				     // Generate an array of page numbers
				        /*
						 * $scope.orderSupplierTotalPages = function() { var
						 * startPage = Math.max(0, $scope.currentPage - 2); var
						 * endPage = Math.min(startPage + 4, totalPages - 1);
						 * 
						 * return Array.from({ length: endPage - startPage + 1 },
						 * (_, i) => startPage + i); };
						 */
				        
				       /*
						 * $scope.orderSupplierTotalPages=[]; var startPage =
						 * currentPage > 1 ? currentPage - 1 : currentPage; var
						 * endPage = currentPage + 3; for (var int = startPage;
						 * int < endPage; int++) {
						 * $scope.orderSupplierTotalPages.push(int); }
						 */
				        
				        return currentPage + ' / ' + totalPages;
				    };
					
				    deferred.resolve(data); // Resolve the promise with the
			      })
			      .catch(function(error) {
			        // Handle any errors that occurred during the API call
			        deferred.reject(error); // Reject the promise with the
											// error
			        var errMsg = error.data.msg;
			    	console.log('Error:' + errMsg);
			      });
				return deferred.promise;
				
				
			}
		};
	}();


    }]);
})();