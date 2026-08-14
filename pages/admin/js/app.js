(function() {
	'use strict';
	angular.element(window).on('load', function() {
		openDB();
		// Code to be executed
	});
	var app = angular.module('banHangOffline',['ui.bootstrap','angularjsToast','ngStorage']);
	
	app.filter('trimZeros', function() {
	    return function(input) {
	        if (!input) return input;  
	        let formatted = parseFloat(input).toFixed(5); // Giữ tối đa 5 chữ số
	        return formatted.replace(/(\.\d*?[1-9])0+$/g, '$1').replace(/\.0*$/, '');
	    };
	});
	
	app.controller('banHangControllerOffline',
			['$scope','$window','$http','$q','$sce','$document','toast','$timeout','$sessionStorage','$interval',function($scope,$window,$http,$q,$sce,$document,toast,$timeout,$sessionStorage,$interval) {
		
				function updateTime() {
			        $scope.currentTime = new Date();
			    }

			    // Update the time every second
			    $interval(updateTime, 1000);

		$scope.linkResources = 'https://dms.lixco.com:7001/LixcoResource/resources/kiot/';
		$scope.title = 'Vui lòng chọn chi nhánh để tiếp tục';
		$scope.message = '';
		$scope.sanPhamTotal = 0;
		$scope.taiToanBoDuLieu = false;
		$scope.categoryInventories = [];
		$scope.priceBooks = [];
		$scope.customers = [];
		$scope.loaiThanhToans = [];
		$scope.tabs = [];
		$scope.VND = 'vnd';
		$scope.PERCENT = 'phantram';
		$scope.selected = undefined;
// $scope.selectedItemsProduct = [];
		$scope.data = []; // Array to store the retrieved data from IndexedDB
		$scope.canDienTu = false;
		// đánh dấu là hóa đơn, đặt hàng, trả hàng
		$scope.tabIndexChild = 0;
		$scope.accountDTO = null;
		$scope.nameTitleHoaDon = 'Hóa đơn ';
		$scope.nameTitleDatHang = 'Đặt hàng ';
		$scope.checkEnter = false;
		$scope.accountDTOs = [];
		$scope.chuongTrinhKhuyenMaiDetails = [];
		$scope.TYPE_SAN_PHAM_MUA = 'sanPhamMua';
		$scope.LOAI_GIAM_GIA_THEO_SO_LUONG = 'giamGiaTheoSoLuongTang';
		var LOAI_GIAM_GIA_THEO_SO_LUONG_CO_DINH = 'giamGiaTheoSoLuongCoDinhTang';
		$scope.LOAI_KM_TANG_VOUCHER = 'voucherTang';
		$scope.chuongTrinhKhuyenMails = [];
		$scope.productDTO8ChonHangKhuyenMais = [];
		$scope.soLuongMuaDTOs = [];
		var banHangDetailDTOChooseKM = null;
		var HINH_THUC_KM_THEO_SL_MUA = 'HH-SOLUONGMUA';
		var HINH_THUC_KM_THEO_SL_MUA_CO_DINH = 'HH-SOLUONGMUA_CODINH';
		var chuongTrinhKhuyenMaiSelect = null;
		var THANH_TOAN_TIEN_MAT = 'tienmat';
		var LOAI_THANH_TOAN_VOUCHER = 'voucher';
		var checkChooseVoucher = false;
		var loaiThanhToanSelect = null;
		$scope.thanhToanDTO = {
				soTien:0,
				khachCanTra:0,
				khachThanhToan:0,
				danhSachLoaiThanhToanDTOs:[]
		};
		$scope.giaDeXuats = [];
		$scope.taiKhoanNganHangs = [];
		$scope.voucherDetailCode = null;
		$scope.banHangDTOPrint = null;
		$scope.loading = false; // Set initial loading state
		$scope.invoiceNumOffline = 0;
		$scope.banHangTemps = [];
		var priceBookDetailsSearch = [];
		var contentType = 'application/json; charset=utf-8';
		var accessToken = null;
		var accessTokenResources = null;
		var userCheck = null;
		var hdkl = null;
		$scope.banHangDTODisplay = null;
		
		$scope.onItemSelectedCustomer = function(customer){
			
		};
		$scope.openSplitButton = false;
		$scope.openInvoiceOffline = function(){
			$('#dlg_open_invoiceoffline').modal('show');
			$scope.openSplitButton = false
		};
		$scope.closeDialogInvoiceOffline = function(){
			$('#dlg_open_invoiceoffline').modal('hide');
		};
		$scope.banHangDTOOffChoseTemp = null;
		$scope.openInvoiceOfflineDetail = function(banHangDTO){
			$scope.banHangDTOOffChoseTemp = banHangDTO;
			$('#dlg_open_invoiceofflinedetail').modal('show');
		};
		$scope.closeDialogInvoiceOfflineDetail = function(){
			$scope.banHangDTOOffChoseTemp = null;
			$('#dlg_open_invoiceofflinedetail').modal('hide');
		};
		
		$scope.categoryInventorySelect = null;
		$scope.selectCategoryInventory = function(){
			if($scope.categoryInventorySelect == null || '' == $scope.categoryInventorySelect){
				dangerToast('Vui lòng chọn chi nhánh!');
			}else{
				try {
					$scope.categoryInventorySelect = JSON.parse($scope.categoryInventorySelect);
					var branchIdAccount = $scope.accountDTO.branchId;
					var branchIdChoose = $scope.categoryInventorySelect.branchId;
					if(branchIdAccount === 0 || branchIdAccount !== branchIdChoose){
						var msg = 'Tài khoản bán hàng không thuộc<div>'+$scope.categoryInventorySelect.branchName+'</div><div>Vui lòng liên hệ admin</div>'
						utilityLib.dialogErrMsg(msg);
						return;
					}
					utilityDongBo.findCategoryInventoryByBranchId(branchIdChoose);
					// test chương trình khuyến mãi, chạy chính thì đóng lại
					// utilityDongBo.dongBoChuongTrinhKhuyenMaiDetail($scope.categoryInventorySelect.branchId);
					
					// tạm thời đóng, khi chạy chính thì mở ra
					 utilityLib.showDialog();
					 if($scope.findByFile){
						 utilityDongBo.sanPhamTotalFile(branchIdChoose);
					 }else{
						 utilityDongBo.sanPhamTotal(branchIdChoose);
					 }
					 
					// find thông tin link tra cứu
					utilityDongBo.dongBoThongTinTaoHoaDonDienTu(branchIdChoose);
					 
					 // tải danh sách bảng giá trước khi tải danh sách tab
					 const date = new Date();
					 const options = { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
					 const formattedDate = date.toLocaleString('en-GB', options);
					 const promises = [];
					 promises.push(utilityDongBo.dongBoPriceBook(formattedDate,branchIdChoose));
					 Promise.all(promises)
					  .then(function() {
						// trước khi tạo thi kiểm tra xem có lưu bảng tạm hay
						// không,
							 // nếu
							 // có thi lấy ra hiển thị
							 getTabs().then((data) => {
								if(data !== undefined){
									$scope.tabs = JSON.parse(data);
								}
								/* tạo tab */
								var tabChecks = $scope.tabs;
								if(tabChecks == undefined || tabChecks == null || tabChecks.length < 1){
									var tab = { 
								  	    	  heading: $scope.nameTitleHoaDon + '1', 
								  	    	  active: true,
								  	    	  stt: 1,
								  	    	  banHangDTO: settingBanHangDTO(),
								  	    	  tabIndexChild:0
								  	      };
									addOneTab(tab);
									$scope.tabs.push(tab);
								}
								
								/*
								 * var accountDTOSet = null; var memberCode =
								 * $scope.accountDTO.memberCode; for (var i = 0;
								 * i < $scope.accountDTOs.length; i++) {
								 * if(memberCode ===
								 * $scope.accountDTOs[i].memberCode){
								 * accountDTOSet = $scope.accountDTOs[i]; } }
								 * $scope.accountDTO = accountDTOSet;
								 */
						  		for (var i = 0; i < $scope.tabs.length; i++) {
						  			var banHangDTOFor = $scope.tabs[i].banHangDTO;
						  			banHangDTOFor.accountDTO = $scope.accountDTO;
						  			var pricebookDTOFor = banHangDTOFor.pricebookDTO;
						  			if(pricebookDTOFor !== undefined && pricebookDTOFor !== null){
						  				var pricebookDTOUpdate = null;
						  				$scope.priceBooks.filter(function(option) {
			    							try {
			    								   if (option.id === pricebookDTOFor.id) {
			    									   pricebookDTOUpdate = option;
			    								   }
			    								} catch (e) {
			    								}
			    							});
						  				banHangDTOFor.pricebookDTO = pricebookDTOUpdate;
						  			}
								}
								$scope.title = $scope.categoryInventorySelect.branchName;
								$scope.closeDialogCategoryInventory();
								$scope.taiToanBoDuLieu = true;
								$scope.invoiceNumOffline = $scope.banHangTemps.length;
								
								
// try {
// //lấy bảng giá có ngày bắt đầu sau cùng
// var priceBookLoad = $scope.priceBooks;
// if(priceBookLoad !== undefined && priceBookLoad !== null &&
// priceBookLoad.length > 0){
// var startDateLast = null;
// var priceBookDTOLast = null;
// for (var int = 0; int < priceBookLoad.length; int++) {
// var startDate =
// utilityLib.convertStringToDateTime(priceBookLoad[int].startDate);
// if (startDateLast === null) {
// startDateLast = startDate;
// priceBookDTOLast = priceBookLoad[int];
// }else {
// if(startDateLast < startDate){
// startDateLast = startDate;
// priceBookDTOLast = priceBookLoad[int];
// }
// }
// }
//								    	
// if(priceBookDTOLast !== null){
// for (var int = 0; int < $scope.tabs.length; int++) {
// $scope.tabs[int].banHangDTO.pricebookDTO = priceBookDTOLast;
// }
// }
//							    	
// }
// } catch (e) {
//									
// }
								
								clickBtnUpdateView();
								// send bảng giá
								utilityLib.sendCayBanGia('XIN CHAO QUY KHACH!','WELCOME!')
						    });
					  })
					  .catch(function(error) {
					    // At least one promise was rejected
					    console.log('Loading error:', error);
					  });
				} catch (e) {
					var msg = 'Bạn chưa chọn chi nhánh.';
					utilityLib.dialogErrMsg(msg);
				}
			}
		}
		$scope.donHangKmSanPham = false;
		$scope.isButtonDisabled = false;
// $scope.thanhToan = async function(){
		$scope.thanhToan = function(){
			$scope.loading = true;
			$timeout(function() {
			
			$scope.thongTinHoaDonDienTuAPI = null;
			$scope.donHangKmSanPham = false;
			var indexTab = findIndexTab();
			var tab = $scope.tabs[indexTab];
			$scope.isButtonDisabled = true;
			$scope.loading = true; // Set loading state to true before making
			var banHangDTO = tab.banHangDTO;
			var banHangDetailDTOs = banHangDTO.banHangDetailDTOs;
// try {
// // kiểm tra có chọn bảng giá tìm chi tiết bảng giá
// var priceBookDTOSelectString = banHangDTO.pricebookDTO;
// if (priceBookDTOSelectString != null) {
// if (priceBookDTOSelectString !== undefined && priceBookDTOSelectString !==
// null && '' !== priceBookDTOSelectString) {
// var priceBookDTOSelect = null;
// try {
// priceBookDTOSelect = JSON.parse(priceBookDTOSelectString);
// } catch (e) {
// priceBookDTOSelect = priceBookDTOSelectString;
// }
// // banHangDTO.pricebookDTO = priceBookDTOSelect;
// }
// }
// } catch (e) {
// }
			if (banHangDetailDTOs === undefined || banHangDetailDTOs === null || banHangDetailDTOs.length <=0) {
				dangerToast('Không có dữ liệu sản phẩm!');
				$scope.loading = false; // Set loading state back to false after
				$scope.isButtonDisabled = false;
				return;
			}
			var accountDTO = banHangDTO.accountDTO;
			if (accountDTO === undefined || accountDTO === null) {
				dangerToast('Vui lòng chọn nhân viên bán!');
				$scope.loading = false; // Set loading state back to false after
				$scope.isButtonDisabled = false;
				return;
			}
			try {
				for (var i = 0; i < banHangDetailDTOs.length; i++) {
					banHangDetailDTOs[i].soLuongOrGiaFail = false;
				}
				for (var i = 0; i < banHangDetailDTOs.length; i++) {
					var banHangDetailDTOCheck = banHangDetailDTOs[i];
					var quantity = banHangDetailDTOCheck.quantity;
					var unitPrice = banHangDetailDTOCheck.unitPrice;
					if (quantity === undefined || quantity === null || quantity === 0 || unitPrice === undefined || unitPrice === null|| unitPrice === 0) {
						banHangDetailDTOs[i].soLuongOrGiaFail = true;
						var productCokieDTO = banHangDetailDTOCheck.productCokieDTO;
						var msg = productCokieDTO.codekiot + ' - ' + productCokieDTO.tenhang + ' có số lượng mua hoặc đơn giá = 0. Vui lòng kiểm tra lại!';
						utilityLib.dialogErrMsg(msg);
						$scope.loading = false; // Set loading state back to
												// false
												// after
						$scope.isButtonDisabled = false;
						// Scroll to the element
						var divTableDetail = document.getElementById('div_table_detail');
						if (divTableDetail) {
							// Get the top position of the row
				            var rowTopPosition = document.getElementById('tr_' + i).offsetTop;
				            // Scroll the div to the top position of the row
				            divTableDetail.scrollTop = rowTopPosition;
				        }
						return;
					}
					
					try {
						var banHangKhuyenMaiDTOsCheck = banHangDetailDTOCheck.banHangKhuyenMaiDTOs;
						if (banHangKhuyenMaiDTOsCheck?.length > 0) {
							banHangKhuyenMaiDTOsCheck.forEach(banHangKhuyenMaiDTOCheck => {
								var banHangKhuyenMaiDetailDTOsCheck = banHangKhuyenMaiDTOCheck.banHangKhuyenMaiDetailDTOs;
								if (banHangKhuyenMaiDetailDTOsCheck?.length > 0) {
									banHangKhuyenMaiDetailDTOsCheck.forEach(banHangKhuyenMaiDetailDTOCheck => {
										var quantityCheckKm = banHangKhuyenMaiDetailDTOCheck.quantity;
										if (quantityCheckKm === 0) {
											var productCokieDTOCheckKm = banHangKhuyenMaiDetailDTOCheck.productCokieDTO;
											var msgKm = productCokieDTOCheckKm.codekiot + ' - ' + productCokieDTOCheckKm.tenhang + ' có số lượng khuyến mãi = 0. Vui lòng kiểm tra lại!';
											utilityLib.dialogErrMsg(msgKm);
											// Set loading state back to false
											// after
											$scope.loading = false; 
											$scope.isButtonDisabled = false;
											return;
										}
									});
								}
							});
						}
					} catch (e) {
					}
				}
			} catch (e) {
			}
			
			var tabIndexChild = tab.tabIndexChild;
			// gọi api để lưu
			banHangDTO.status = tabIndexChild;
			banHangDTO.categoryInventory = $scope.categoryInventorySelect;
			banHangDTO.date = new Date();
			// set lại thanh toán
			var khachDua = banHangDTO.khachDua;
			var khachDuaNumber = khachDua;
			try {
				khachDuaNumber = parseInt(khachDua.replace(/,/g, ""), 10);
			} catch (e) {
			}
			var canTraTest = banHangDTO.canTra;
			var canTraNumber = canTraTest;
			try {
				canTraNumber = parseInt(canTraTest.replace(/,/g, ""), 10);
			} catch (e) {
			}
			
			banHangDTO.khachDua = khachDuaNumber
			var priceBookStr = banHangDTO.pricebookDTO;
			try {
				if(priceBookStr !== undefined && priceBookStr !== null && priceBookStr !== ''){
					var priceBookJson = JSON.parse(priceBookStr);
					banHangDTO.pricebookDTO = priceBookJson;
				}else{
					banHangDTO.pricebookDTO = null;
				}
			} catch (e) {
			}
			
			var doiTuongKhachHangDTOStr = banHangDTO.doiTuongKhachHangDTO;
			try {
				if(doiTuongKhachHangDTOStr !== undefined && doiTuongKhachHangDTOStr !== null && doiTuongKhachHangDTOStr !== ''){
					var doiTuongKhachHangDTOJson = JSON.parse(doiTuongKhachHangDTOStr);
					banHangDTO.doiTuongKhachHangDTO = doiTuongKhachHangDTOJson;
				}else{
					dangerToast('Chưa chọn đối tượng khách hàng. Vui lòng kiểm tra lại.');
					$scope.loading = false; // Set loading state back to
					$scope.isButtonDisabled = false;
					return;
				}
			} catch (e) {
			}
			console.log(banHangDTO.doiTuongKhachHangDTO);
			var customerDTOHDDT = null;
			var customerStr = banHangDTO.customerDTO;
			try {
				if(customerStr !== undefined && customerStr !== null && customerStr !== ''){
					var customerJson = null;
					var checkCusNotObject = false;
					try {
						customerJson = JSON.parse(customerStr);
						if (customerJson.code === undefined) {
							checkCusNotObject = true;
							customerJson = null;
						}
					} catch (e) {
						checkCusNotObject = true;
					}
					if (checkCusNotObject) {
						customerStr = customerStr.toLowerCase();
						var customerArray = $scope.customers;
						  customerArray.filter(function(option) {
						       try {
						    	   var normalizedTen = convertViToEn(option.name);
						    	   try {
						    		   normalizedTen = normalizedTen.toLowerCase();
									} catch (e) {
									}
							       if (option.phone.toLowerCase() === customerStr || option.code.toLowerCase() === customerStr 
							    		   || normalizedTen === customerStr) {
							    	   customerJson = option;
							    	   return true;
							       }
								} catch (e) {
								}
							});
					}
					if(customerJson === undefined || customerJson === null){
						dangerToast('Khách hàng không hợp lệ. Vui lòng chọn lại.')
						$scope.isButtonDisabled = false;
					    $scope.loading = false;
						return;
					}
					banHangDTO.customerDTO = customerJson;
				}else{
					banHangDTO.customerDTO = null;
				}
			} catch (e) {
			}
			var customerDTOResult = banHangDTO.customerDTO;
			try {
				if(customerDTOResult !== undefined && customerDTOResult !== null){
					customerDTOHDDT = {
							nguoiMuaHang:'',
							tenDonVi:customerDTOResult.tenDonVi,
							maSoThue:customerDTOResult.maSoThue,
							diaChi:customerDTOResult.diaChi
							
						};
				}
			} catch (e) {
			}
			if(customerDTOHDDT === null){
				customerDTOHDDT = {
						nguoiMuaHang:'Khách lẻ',
						tenDonVi:'Người mua không lấy hoá đơn',
						maSoThue:'',
						diaChi:''
				};
			}
			banHangDTO.customerDTOHDDT = customerDTOHDDT;
			var kiemTraTienKhachDua = false;
			if(!$scope.banHangCongNo){
				kiemTraTienKhachDua = true;
			}else{
				if((banHangDTO.customerDTO === undefined || banHangDTO.customerDTO === null || banHangDTO.customerDTO === '')){
					// khách lẻ
					kiemTraTienKhachDua = true;
				}
			}
			if(kiemTraTienKhachDua){
				try {
					if(khachDuaNumber <= 0){
						var msg = 'Chưa nhập số tiền khách thanh toán. Vui lòng kiểm tra lại!';
						dangerToast(msg);
						$scope.loading = false; // Set loading state back to
						$scope.isButtonDisabled = false;
						return;
					}else{
						if(khachDuaNumber < canTraNumber){
							var msg = 'Số tiền khách thanh toán chưa đủ. Vui lòng kiểm tra lại!';
							dangerToast(msg);
							$scope.loading = false; // Set loading state back to
							$scope.isButtonDisabled = false;
							return;
						}
					}
				} catch (e) {
				}
			}
			var UUIDClient = banHangDTO.UUIDClient;
			if(UUIDClient === undefined || UUIDClient === null || UUIDClient === ''){
				banHangDTO.UUIDClient = utilityLib.generateUUID();
			}
			console.log(banHangDTO.UUIDClient);
			$scope.banHangDTOPrint = banHangDTO;
			try {
				var banHangKhuyenMaiDTOHDArr = banHangDTO.banHangKhuyenMaiDTOHD;
				if(banHangKhuyenMaiDTOHDArr !== undefined && banHangKhuyenMaiDTOHDArr !== null && banHangKhuyenMaiDTOHDArr.length > 0){
					for(var i = 0; i < banHangKhuyenMaiDTOHDArr.length;i++){
						var banHangKhuyenMaiDetailDTOs = banHangKhuyenMaiDTOHDArr[i].banHangKhuyenMaiDetailDTOs;
						if(banHangKhuyenMaiDetailDTOs !== undefined && banHangKhuyenMaiDetailDTOs.length > 0){
							$scope.donHangKmSanPham =  true;
						}
					}
					
					// tạm thời đóng, chờ thống nhất phương án
// var gioiHanSoLuongKhuyenMai = banHangKhuyenMaiDTOHD.gioiHanSoLuongKhuyenMai;
// if(gioiHanSoLuongKhuyenMai){
// var conSoLuongCTKM = true;
// for (const detail of banHangKhuyenMaiDetailDTOs) {
// var chuongTrinhKhuyenMaiDetailId = detail.chuongTrinhKhuyenMaiDetailId;
// chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai = null;
// const result = await
// utilityDongBo.timChuongTrinhKhuyenMaiDetailTheoId(chuongTrinhKhuyenMaiDetailId);
// if(chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai !== undefined &&
// chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai !== null){
// var soLuongDaKM =
// chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai.soLuongDaKM;
// var soLuongToiDaKM =
// chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai.soLuongToiDaKM;
// console.log('chuongTrinhKhuyenMaiDetailId ' + chuongTrinhKhuyenMaiDetailId +
// ': soLuongDaKM ' + soLuongDaKM + ' - soLuongToiDaKM ' + soLuongToiDaKM);
// if(soLuongDaKM >= soLuongToiDaKM){
// conSoLuongCTKM = false;
// }
// }
// }
// if(!conSoLuongCTKM){
// dangerToast('Số lượng không còn đủ CTKM. Vui lòng kiểm tra lại');
// $scope.loading = false; // Set loading state back to
// $scope.isButtonDisabled = false;
// return;
// }
// }
				}
			} catch (e) {
			}
			findThietLapIn();
			var soBanIn = $scope.thietLapIn.soBanIn;
			// test
// // $('#dia_view_report_hddt').modal('show');
// for (var i = 0; i < soBanIn; i++) {
// utility.printHTMLByDivId("divReportHTML_hddt");
// utility.printHTML();
// }
// var re = true;
// if(re){
// $scope.loading = false; // Set loading state back to
// $scope.isButtonDisabled = false;
// return;
// }
			// Construct request headers
	        var headers = {
	            'Content-Type': contentType,
	            'Authorization': accessToken,
	            'hdkl': hdkl
	        };
	        /*
	         * @kiểm tra xem có mạng kết nối với server hay không
	         * */
			$http({
				  method: 'GET',
				  url: '/kiot/api/data/invoiceKiot/ping',
				  headers: headers,
				  timeout: 1500 // Timeout sau 1.5 giây
				}).then(function successCallback(response) {
				  console.log('Kết nối thành công:', response);
				  
				var requestBody = {
					param1: $scope.banHangDTOPrint
				};
						
				var requestOptions = {
					method: 'POST',
					url: '/kiot/api/data/banhang/save',
					data: requestBody,
					headers: headers,
					timeout: 35000 // Timeout sau 35 giây
				};
				$http(requestOptions)
							.then(function(response) {
							var data = response.data;
							var khoaSoStatus = data.khoaSoStatus;
							if(khoaSoStatus === 1){
								var msg = data.msg;
								utilityLib.dialogErrMsg(msg);
								$scope.loading = false; // Set loading state back to
								$scope.isButtonDisabled = false;
								return;
							}
							$scope.banHangDTOPrint.invoiceCode = data.invoiceCode;
							$scope.banHangDTOPrint.date = data.date;
							$scope.banHangDTOPrint.linkLogo = $scope.linkResources + 'logo/' + data.logo;
								    // lấy thông tin xuất hóa đơn điện tử
							try {
			// var thongTinHoaDonDienTuAPI =
			// utilityLib.convertStringToObject(data.thongTinHoaDonDienTuAPI);
								var thongTinHoaDonDienTuAPI = data.thongTinHoaDonDienTuAPI;
								if(thongTinHoaDonDienTuAPI != null){
								    $scope.thongTinHoaDonDienTuAPI = new ThongTinHoaDonDienTuAPI(
								    				thongTinHoaDonDienTuAPI.supplierTaxCode,
								    				thongTinHoaDonDienTuAPI.reservationCode,
								    				thongTinHoaDonDienTuAPI.codeOfTax,
								    				thongTinHoaDonDienTuAPI.invoiceNo,
								    				thongTinHoaDonDienTuAPI.invoiceSeries
									 );
								 }
							} catch (e) {
							}
							try {
								// lấy danh sách cập nhật lại tồn kho của sản phẩm
								var sanPhams = data.sanPham;
								for (var i = 0; i < sanPhams.length; i++) {
									var productId = sanPhams[i].id;
									for (var j = 0; j < $scope.data.length; j++) {
										// cập nhật trong db
										// cập nhật ở danh sách tải lên
										if ($scope.data[j].id === productId) {
											var quantityUpdate = sanPhams[i].quantity;
											$scope.data[j].quantity = quantityUpdate;
											try {
												if(quantityUpdate === 0){
													var tinhTrangSanPhamCode = $scope.data[j].tinhTrangSanPhamCode;
													if(tinhTrangSanPhamCode !== undefined && tinhTrangSanPhamCode !== null && '5-3' === tinhTrangSanPhamCode){
														$scope.data[j].tinhTrangSanPhamCode = '9-3';
													}
												}
											} catch (e) {
											}
											break;
										}
									}
										// cập nhật tồn kho của sản phẩm khuyến mãi nếu có
								}
							} catch (e) {
							}
									
			// var re = true;
			// if(re){
			// return;
			// }
							var tuDongChuyenHoaDonLocal = $scope.banHangDTOPrint.tuDongChuyenHoaDon;
							//in hóa đơn
							settingInvoicePrint(soBanIn);
							/* $('#dia_view_report').modal('show'); */
							
							sendBroadcastInvoiceSave($scope.banHangDTOPrint);
							
							//cài đặt remove tab hóa đơn khi đã lưu thành công.
							settingRemoveInvoiceTab(indexTab);
							
							$scope.syncInvoiceOffline();
							infoToast('Thanh toán thành công!');
							/* dangerToast(data.msg); */
									
							try {
								utilityLib.settingCayBangGiaThanhToan();
							} catch (e) {
							}
									
									/* $scope.addTab(); */
							$timeout(function() {
								$scope.isButtonDisabled = false;
								$scope.loading = false;
							}, 300);
						})
						.catch(function(error) {
							saveInvoiceTemp(soBanIn,indexTab);
							saveBackup(headers);
					});
				  
				}, function errorCallback(error) {
				  if (error.status === -1) {
				    console.error('Không thể kết nối mạng hoặc API không phản hồi');
				  } else {
				    console.error('Lỗi từ server:', error);
				  }
				  saveInvoiceTemp(soBanIn,indexTab);
				  saveBackup(headers);
				});
			},400);
		};
		function luuBanHangTempAndPrint(indexTab){
			try {
				addBanHangTemp($scope.banHangDTOPrint);
				var tuDongChuyenHoaDonLocal = $scope.banHangDTOPrint.tuDongChuyenHoaDon;
// if(tuDongChuyenHoaDonLocal){
// //có xuất thông tin xuất hóa đơn điện tử
// utility.printHTMLByDivId("divReportHTML_hddt");
// }else{
				/*
				 * @25/7/2024 anh Vinh yêu cầu in lại mẫu cũ, bổ sung các trường
				 * thuế yêu cầu. Không sử dụng mẫu mới thiết kế
				 */
					utility.printHTML();
// }				
					sendBroadcastInvoiceSave($scope.banHangDTOPrint);
				try {
					if (indexTab > -1) {
						$scope.tabs.splice(indexTab, 1);
					}
					if($scope.tabs.length === 0){
						$scope.addTab();
						$scope.activeTab = $scope.tabs[0].stt;
					}
				} catch (e) {
				}
				try {
					settingCookie($scope.tabs);
				} catch ( e) {
				}
			    infoToast('Lưu dưới dạng hóa đơn OFFLINE để đồng bộ sau!')
			    $scope.banHangTemps.push($scope.banHangDTOPrint);
			    $scope.invoiceNumOffline = $scope.banHangTemps.length;
			} catch (e) {
			}
		}
		var dangDongBoOFFL = false;
		$scope.syncInvoiceOffline = function(){
			try {
				// kiểm tra xem danh sách đơn hàng tạm có hay không,
				// nếu có thì đồng bộ về
				if ($scope.banHangTemps !== null && $scope.banHangTemps !== undefined && $scope.banHangTemps.length > 0 && !dangDongBoOFFL) {
					dangDongBoOFFL = true;
					infoToast('Bắt đầu đồng bộ các hóa đơn offline!');
					var customerArray = $scope.customers;
					for (var i = 0; i < $scope.banHangTemps.length; i++) {
						var priceBookStr = $scope.banHangTemps[i].pricebookDTO;
						try {
							if(priceBookStr !== undefined && priceBookStr !== null && priceBookStr !== ''){
								var priceBookJson = JSON.parse(priceBookStr);
								$scope.banHangTemps[i].pricebookDTO = priceBookJson;
							}else{
								$scope.banHangTemps[i].pricebookDTO = null;
							}
						} catch (e) {
						}
						var customerStr = $scope.banHangTemps[i].customerDTO;
						try {
							if(customerStr !== undefined && customerStr !== null && customerStr !== ''){
								var customerJson = null;
								try {
									customerJson = JSON.parse(customerStr);
								} catch (e) {
									customerStr = customerStr.toLowerCase();
									  customerArray.filter(function(option) {
									       try {
									    	   var normalizedTen = convertViToEn(option.name);
									    	   try {
									    		   normalizedTen = normalizedTen.toLowerCase();
												} catch (e) {
												}
										       if (option.phone.toLowerCase() === customerStr || option.code.toLowerCase() === customerStr 
										    		   || normalizedTen === customerStr) {
										    	   customerJson = option;
										    	   return true;
										       }
											} catch (e) {
											}
										});
								}
								$scope.banHangTemps[i].customerDTO = customerJson;
							}else{
								$scope.banHangTemps[i].customerDTO = null;
							}
						} catch (e) {
						}
						
					}
					// kiểm tra xem có bị lỗi doiTuongKhachHangDTO, DanhSachLoaiThanhToanDTO, khachDua
					var banHangTempCheck = $scope.banHangTemps;
					for (var i = 0; i < banHangTempCheck.length; i++) {
						var doiTuongKhachHangStr = banHangTempCheck[i].doiTuongKhachHangDTO;
						if(doiTuongKhachHangStr !== undefined && doiTuongKhachHangStr !== null && doiTuongKhachHangStr !== ''){
							try{
								let doiTuongKhachHangObj = JSON.parse(doiTuongKhachHangStr);
								banHangTempCheck[i].doiTuongKhachHangDTO = doiTuongKhachHangObj;
							} catch (e) {
								console.log("Error parsing doiTuongKhachHangDTO JSON string: ");
							}
						}
						var danhSachLoaiThanhToanDTOsCheck = banHangTempCheck[i].danhSachLoaiThanhToanDTOs;
						for (var j = 0; j < danhSachLoaiThanhToanDTOsCheck.length; j++) {
							var loaiThanhToan = danhSachLoaiThanhToanDTOsCheck[j].loaiThanhToan;
							if (Array.isArray(loaiThanhToan)) {
								var loaiThanhToanUpdate = loaiThanhToan[0];
								loaiThanhToan = loaiThanhToanUpdate;
								danhSachLoaiThanhToanDTOsCheck[j].loaiThanhToan = loaiThanhToan;
							    console.log("loaiThanhToan is an array");
							}
							var mayTinhTienStr = danhSachLoaiThanhToanDTOsCheck[j].mayTinhTien;
							if(mayTinhTienStr !== undefined && mayTinhTienStr !== null && mayTinhTienStr !== ''){
								try{
									if (mayTinhTienStr.mayTinhTienCode === undefined) {
										let mayTinhTienObj = JSON.parse(mayTinhTienStr);
										danhSachLoaiThanhToanDTOsCheck[j].mayTinhTien = mayTinhTienObj;
									}
								} catch (e) {
									console.log("Error parsing mayTinhTien JSON string: ");
								}
							}
							
						}
						banHangTempCheck[i].danhSachLoaiThanhToanDTOs = danhSachLoaiThanhToanDTOsCheck;
						
						try{
							// set lại thanh toán
							var khachDua = banHangTempCheck[i].khachDua;
							var khachDuaNumber = khachDua;
							try {
								khachDuaNumber = parseInt(khachDua.replace(/,/g, ""), 10);
							} catch (e) {
							}
							banHangTempCheck[i].khachDua = khachDuaNumber;
						}catch(et){
							
						}
						
					}
					$scope.banHangTemps = banHangTempCheck;
					
					// Construct request headers
			        var headersSyn = {
			            'Content-Type': contentType,
			            'Authorization': accessToken,
			            'hdkl': hdkl
			        };
			        /*
			         * @kiểm tra xem có mạng kết nối với server hay không
			         * */
					$http({
						  method: 'GET',
						  url: '/kiot/api/data/invoiceKiot/ping',
						  headers: headersSyn,
						  timeout: 1000 // Timeout sau 1 giây
						}).then(function successCallback(response) {
						  console.log('Kết nối thành công:', response);
						  
							var requestBody2 = {
										// Add your request parameters here
								param1: $scope.banHangTemps
							};
							var requestOptions2 = {
								method: 'POST',
								url: '/kiot/api/banhang/saves',
								data: requestBody2
							};
							$http(requestOptions2)
									.then(function(response) {
										var data = response.data;
										try {
											// lấy danh sách cập nhật
											// lại tồn kho của sản phẩm
											var sanPhams = data.sanPham;
											for (var i = 0; i < sanPhams.length; i++) {
												var productId = sanPhams[i].id;
													for (var j = 0; j < $scope.data.length; j++) {
														if ($scope.data[j].id === productId) {
															var quantityUpdate = sanPhams[i].quantity;
															$scope.data[j].quantity = quantityUpdate;
															try {
																if(quantityUpdate === 0){
																	var tinhTrangSanPhamCode = $scope.data[j].tinhTrangSanPhamCode;
																	if(tinhTrangSanPhamCode !== undefined && tinhTrangSanPhamCode !== null && '5-3' === tinhTrangSanPhamCode){
																		$scope.data[j].tinhTrangSanPhamCode = '9-3';
																	}
																}
															} catch (e) {
															}
																
															break;
															}
													}
														// cập nhật tồn kho của
														// sản phẩm khuyến mãi
														// nếu
														// có
												}
											} catch (e) {
											}
												
											/*
											* @thêm ngày 18-2-2025: chỉ remove những hóa đơn OFF đã đồng bộ thành công
											* */
											try{
												var invoiceCodeOffs = data.invoiceCodeOffs;
												for (var i = 0; i < invoiceCodeOffs.length; i++) {
													var invoiceCodeOffSyn = invoiceCodeOffs[i];
													deleteBanHangTemp(invoiceCodeOffSyn);
												}
												var banHangTempSyn = $scope.banHangTemps.filter(function(invoice) {
														 return invoiceCodeOffs.indexOf(invoice.invoiceCode) === -1;
												});
												$scope.banHangTemps = banHangTempSyn;
												$scope.invoiceNumOffline = $scope.banHangTemps.length;
												infoToast('Đồng bộ các hóa đơn offline thành công! ' + invoiceCodeOffs);
											}catch(edb){
													
											}
												
											// xóa ở db
	//										clearBanHangTemps();
	//										$scope.banHangTemps = [];
	//									    $scope.invoiceNumOffline = $scope.banHangTemps.length;
	//									    infoToast('Đồng bộ các hóa đơn offline thành công! ');
								   dangDongBoOFFL = false;
								}).catch(function(error) {
										dangerToast('Có lỗi khi đồng bộ về server. Vui lòng thử lại sau');
										dangDongBoOFFL = false;
								});

						  
						}, function errorCallback(error) {
						  if (error.status === -1) {
								dangerToast('Có lỗi khi đồng bộ về server. Vui lòng thử lại sau');
								dangDongBoOFFL = false;
							    console.error('Không thể kết nối mạng hoặc API không phản hồi');
						  } else {
								dangerToast('Có lỗi khi đồng bộ về server. Vui lòng thử lại sau');
								dangDongBoOFFL = false;
							    console.error('Lỗi từ server:', error);
						  }
					});
				}
			} catch (e) {
			}
		};
		
		$scope.saveKhachThanhToan = function(){
			var khachThanhToan = 0;
			var tienThuaTraKhach = 0;
			// lấy danh sách loại thanh toán
			var danhSachLoaiThanhToanDTOs = $scope.thanhToanDTO.danhSachLoaiThanhToanDTOs;
			if (danhSachLoaiThanhToanDTOs !== undefined && danhSachLoaiThanhToanDTOs !== null 
					&& danhSachLoaiThanhToanDTOs.length > 0) {
				var msgErr = null;
				for (var i = 0; i < danhSachLoaiThanhToanDTOs.length; i++) {
					var loaiThanhToanCode = danhSachLoaiThanhToanDTOs[i].loaiThanhToan.code;
					if(loaiThanhToanCode === 'the'){
						var mayTinhTienStr = danhSachLoaiThanhToanDTOs[i].mayTinhTien;
						if(mayTinhTienStr === undefined || mayTinhTienStr === null || mayTinhTienStr === ''){
							// thanh toán = thẻ nhưng ko chọn máy tính tiền
							msgErr = "Thanh toán bằng thẻ. Vui lòng chọn máy POS";
							break;
						}
						try {
							if(mayTinhTienStr !== undefined && mayTinhTienStr !== null && mayTinhTienStr !== ''){
								var mayTinhTienJson = null;
								var checkNotObject = false;
								try {
									mayTinhTienJson = JSON.parse(mayTinhTienStr);
									if (mayTinhTienJson.mayTinhTienCode === undefined) {
										checkNotObject = true;
										mayTinhTienJson = null;
									}
								} catch (e) {
									checkNotObject = true;
								}
								if (checkNotObject) {
									mayTinhTienStr = mayTinhTienStr.toLowerCase();
									var mayTinhTienArray = $scope.mayTinhTiens;
									mayTinhTienArray.filter(function(option) {
									       try {
									    	   var normalizedTen = convertViToEn(option.mayTinhTienName);
									    	   try {
									    		   normalizedTen = normalizedTen.toLowerCase();
												} catch (e) {
												}
										       if (option.mayTinhTienCode.toLowerCase() === customerStr || option.mayTinhTienCode.toLowerCase() === customerStr 
										    		   || normalizedTen === mayTinhTienStr) {
										    	   mayTinhTienJson = option;
										    	   return true;
										       }
											} catch (e) {
											}
										});
								}
								if(mayTinhTienJson === undefined || mayTinhTienJson === null){
									dangerToast('Máy POS không hợp lệ. Vui lòng chọn lại.')
									return;
								}
								danhSachLoaiThanhToanDTOs[i].mayTinhTien = mayTinhTienJson;
							}else{
								danhSachLoaiThanhToanDTOs[i].mayTinhTien = null;
							}
						} catch (e) {
						}
					}
				}
				if(msgErr !== null){
					utilityLib.dialogErrMsg(msgErr);
					return;
				}
				for (var i = 0; i < danhSachLoaiThanhToanDTOs.length; i++) {
					khachThanhToan += danhSachLoaiThanhToanDTOs[i].tienLoaiThanhToan;
				}
			} else {
				danhSachLoaiThanhToanDTOs = findDanhSachLoaiThanhToanDTO(THANH_TOAN_TIEN_MAT);
				/*
				 * var danhSachLoaiThanhToanDTO = {
				 * loaiThanhToan:findDanhSachLoaiThanhToanDTO(THANH_TOAN_TIEN_MAT),
				 * taiKhoanNganHang:null, tienLoaiThanhToan:0 };
				 * danhSachLoaiThanhToanDTOs.push(danhSachLoaiThanhToanDTO);
				 */
			}
			var indexTab = findIndexTab();
			var banHangDTO = $scope.tabs[indexTab].banHangDTO;
			tienThuaTraKhach = khachThanhToan - banHangDTO.canTra;
			banHangDTO.danhSachLoaiThanhToanDTOs = danhSachLoaiThanhToanDTOs;
			banHangDTO.khachDua = khachThanhToan;
			banHangDTO.tienThua = tienThuaTraKhach;
			banHangDTO
					.loaiThanhToanNames = findLoaiThanhToanNames(danhSachLoaiThanhToanDTOs);
			banHangDTO
					.loaiThanhToanCodes = findLoaiThanhToanCodes(danhSachLoaiThanhToanDTOs);
			$scope.tabs[indexTab].banHangDTO = banHangDTO;
			/*
			 * if (khachThanhToan == 0) { settingCayBangGiaCanTT(); } else {
			 * double khachThanhToanMain = khachThanhToan; double
			 * tienThuaTraKhachMain = tienThuaTraKhach;
			 * 
			 * 
			 * try { String tile = "KHACH THANH TOAN";
			 * CallKiotVietAPI.sendCayBangGia(tile,
			 * formatHandler.getNumberFormat(khachThanhToanMain, 100000) + "
			 * VND", 1000); } catch (Exception e) { } try { String tile = "TIEN
			 * THUA TRA KHACH"; CallKiotVietAPI.sendCayBangGia(tile,
			 * formatHandler.getNumberFormat(tienThuaTraKhachMain, 100000) + "
			 * VND", 2000); } catch (Exception e) { } }
			 */
			try {
				settingCookie($scope.tabs);
			} catch (e) {
			}
//			gửi sang màn hình phụ
			sendBroadcast(banHangDTO);
			$scope.closeDialogKhachThanhToan('close');
		};
		
		$scope.apDungVoucher = function(){
			var voucherDetailCode = $scope.voucherDetailCode;
			if (voucherDetailCode == null || "" === (voucherDetailCode)) {
				dangerToast('Vui lòng nhập đầy đủ thông tin *!')
				return;
			}
			// tìm voucher
			$http.get('/kiot/api/data/danhMuc/voucherDetail/code/'+voucherDetailCode+'',{
				headers: {
			        'Content-Type': contentType,
			        'Authorization': accessToken
			    }
			})
		      .then(function(response) {
		        var data = response.data.data;
			    var voucherDetailDTO = data;
				if (voucherDetailDTO == null) {
					dangerToast("Voucher " + voucherDetailCode + " không tồn tại");
					return;
				}
				var status = voucherDetailDTO.status;
				if (status == 2) {
					dangerToast("Voucher " + voucherDetailCode + " đã sử dụng");
					return;
				}
				if (status == 3) {
					dangerToast("Voucher " + voucherDetailCode + " đã hủy");
					return;
				}
				try {
					var danhSachLoaiThanhToanDTOs = $scope.thanhToanDTO.danhSachLoaiThanhToanDTOs;
					if (danhSachLoaiThanhToanDTOs != null && danhSachLoaiThanhToanDTOs.length > 0) {
						for (var i = 0; i < danhSachLoaiThanhToanDTOs.length; i++) {
							if (voucherDetailCode === danhSachLoaiThanhToanDTOs[i].voucherDetailCode) {
								danhSachLoaiThanhToanDTO = danhSachLoaiThanhToanDTOs[i];
								break;
							}
						}
						if (danhSachLoaiThanhToanDTO != null) {
							dangerToast("Voucher " + voucherDetailCode + " đã sử dụng");
							return;
						}
					}
				} catch (e) {
				}
				settingGiaThanhToan(voucherDetailDTO);
				$scope.closeChooseVoucher('close');
		      })
		      .catch(function(error) {
		        // Handle any errors that occurred during the API call
		    	dangerToast(error)
		      });
		};
		
		$scope.closeChooseVoucher = function(close){
			$scope.voucherDetailCode = null;
			checkChooseVoucher = false;
			if (close === 'close') {
				$('#dlg_choose_voucher').modal('hide');
			}
		};
		
		$scope.closeDialogKhachThanhToan = function(close){
			loaiThanhToanSelect = null;
			$scope.thanhToanDTO = {
					soTien:0,
					khachCanTra:0,
					khachThanhToan:0,
					danhSachLoaiThanhToanDTOs:[]
			};
			$scope.giaDeXuats = [];
			if (close === ('close')) {
				$('#dlg_khachthanhtoan').modal('hide');
			}
		};
		
		$scope.deleteChonLoaiThanhToan = function(dsloaithanhtoan){
			var danhSachLoaiThanhToanDTOs = $scope.thanhToanDTO.danhSachLoaiThanhToanDTOs;
			var index = danhSachLoaiThanhToanDTOs.indexOf(dsloaithanhtoan);
			if (index !== -1) {
				danhSachLoaiThanhToanDTOs.splice(index, 1);
			}
			var soTien = 0;
			for (var i = 0; i < danhSachLoaiThanhToanDTOs.length; i++) {
				soTien += danhSachLoaiThanhToanDTOs[i].tienLoaiThanhToan;
			}
			loaiThanhToanSelect = null;
			$scope.thanhToanDTO.soTien = $scope.thanhToanDTO.khachCanTra - soTien;
			$scope.thanhToanDTO.khachThanhToan = soTien;
			$scope.thanhToanDTO.danhSachLoaiThanhToanDTOs = danhSachLoaiThanhToanDTOs;
			var indexTab = findIndexTab();
			var item = $scope.tabs[indexTab].banHangDTO;
			item.khachDua = $scope.thanhToanDTO.khachThanhToan;
			item.tienThua = item.canTra - item.khachDua;
			// item.getKhachDua() - item.getCanTra()
			loadGiaDeXuat(item);
			try {
				settingCookie($scope.tabs);
			} catch (e) {
			}
//			gửi sang màn hình phụ
			sendBroadcast(item);
		};
		
		$scope.selectGiaDeXuat = function(giadexuat){
			var soTienStr = $scope.thanhToanDTO.soTien;
			var soTienNum = soTienStr;
			try {
				soTienNum = parseInt(soTienStr.replace(/,/g, ""), 10);
			} catch (e) {
			}
			$scope.thanhToanDTO.soTien = soTienNum;
			var tienThuaTraKhach = 0;
			// lấy danh sách loại thanh toán
			var danhSachLoaiThanhToanDTOs = $scope.thanhToanDTO.danhSachLoaiThanhToanDTOs;
			if (danhSachLoaiThanhToanDTOs !== undefined && danhSachLoaiThanhToanDTOs !== null 
					&& danhSachLoaiThanhToanDTOs.length > 0) {
				// cập nhật ô số tiền
				$scope.thanhToanDTO.soTien = giadexuat;
			} else {
				// set hình thức thanh toán là tiền mặt, đồng thời ẩn dialog
// var danhSachLoaiThanhToanDTO = {
// loaiThanhToan:findDanhSachLoaiThanhToanDTO(THANH_TOAN_TIEN_MAT),
// taiKhoanNganHang:null,
// tienLoaiThanhToan:giadexuat
// };
				// cập nhật ngày 21-11-2023, lỗi danhSachLoaiThanhToanDTOs khi
				// select giá đề xuất
				danhSachLoaiThanhToanDTOs = findDanhSachLoaiThanhToanDTO(THANH_TOAN_TIEN_MAT);
				try {
					danhSachLoaiThanhToanDTOs[0].taiKhoanNganHang=null;
					danhSachLoaiThanhToanDTOs[0].tienLoaiThanhToan=giadexuat;
				} catch (e) {
					danhSachLoaiThanhToanDTOs = [];
					var loaiThanhToans = $scope.loaiThanhToans;
					var code = THANH_TOAN_TIEN_MAT;
					var danhSachLoaiThanhToanDTO = null;
					for (var i = 0; i < loaiThanhToans.length; i++) {
			  			if(code === loaiThanhToans[i].code){
			  				danhSachLoaiThanhToanDTO = {
			  					loaiThanhToan : loaiThanhToans[i],
			  					taiKhoanNganHang:null,
								tienLoaiThanhToan:giadexuat
			  				}
			  				break;
			  			}
			  		}
					danhSachLoaiThanhToanDTOs.push(danhSachLoaiThanhToanDTO);
				}
				
// danhSachLoaiThanhToanDTOs.push(danhSachLoaiThanhToanDTO);
				
				var indexTab = findIndexTab();
				var banHangDTO = $scope.tabs[indexTab].banHangDTO;
				tienThuaTraKhach = giadexuat - banHangDTO.canTra;
				banHangDTO.danhSachLoaiThanhToanDTOs = danhSachLoaiThanhToanDTOs;
				banHangDTO.khachDua = giadexuat;
				banHangDTO.tienThua = tienThuaTraKhach;
				danhSachLoaiThanhToanDTOs
						.loaiThanhToanNames = findLoaiThanhToanNames(danhSachLoaiThanhToanDTOs);
				banHangDTO
						.loaiThanhToanCodes = findLoaiThanhToanCodes(danhSachLoaiThanhToanDTOs);
				$scope.tabs[indexTab].banHangDTO = banHangDTO;
				try {
					settingCookie($scope.tabs);
				} catch (e) {
				}
//				gửi sang màn hình phụ
				sendBroadcast(banHangDTO);
			}
			$('#dlg_khachthanhtoan').modal('hide');
		};
		$scope.selectLoaiThanhToan = function(loaithanhtoan){
			loaiThanhToanSelect = loaithanhtoan;
			checkChooseVoucher = false;
			if (LOAI_THANH_TOAN_VOUCHER === (loaithanhtoan.code)) {
				checkChooseVoucher = true;
				document.getElementById('ipt_voucher').focus();
				document.getElementById('ipt_voucher').select();
				$('#dlg_choose_voucher').modal('show');
				return;
			}
			settingGiaThanhToan(null);
		};
		
		function settingGiaThanhToan(voucherDetailDTO){
			var soTienStr = $scope.thanhToanDTO.soTien;
			var soTienNum = soTienStr;
			try {
				soTienNum = parseInt(soTienStr.replace(/,/g, ""), 10);
			} catch (e) {
			}
			$scope.thanhToanDTO.soTien = soTienNum;
			var soTien = $scope.thanhToanDTO.soTien;
			$scope.giaDeXuats = [];
			$scope.giaDeXuats.push(0);
			var danhSachLoaiThanhToanDTOs = $scope.thanhToanDTO.danhSachLoaiThanhToanDTOs;
			if (danhSachLoaiThanhToanDTOs === undefined || danhSachLoaiThanhToanDTOs === null) {
				danhSachLoaiThanhToanDTOs = [];
			}
			
			var soTienDSThanhToan = 0;
			for (var i = 0; i < danhSachLoaiThanhToanDTOs.length; i++) {
				soTienDSThanhToan += danhSachLoaiThanhToanDTOs[i].tienLoaiThanhToan;
			}
			var soTienConLaiToiDa = $scope.thanhToanDTO.khachCanTra - soTienDSThanhToan;
			var giaTriPhieuThu = 0;
			if(soTien >= soTienConLaiToiDa){
				giaTriPhieuThu = soTienConLaiToiDa;
			}else{
				giaTriPhieuThu = soTien;
			}
			console.log("giaTriPhieuThu " + giaTriPhieuThu);
			if (voucherDetailDTO != null) {
				soTien = voucherDetailDTO.giaTriVoucher;
			}
			var danhSachLoaiThanhToanDTO = null;
			if (voucherDetailDTO == null) {
				for (var i = 0; i < danhSachLoaiThanhToanDTOs.length; i++) {
					var danhSachLoaiThanhToanDTO1 = danhSachLoaiThanhToanDTOs[i];
					if (danhSachLoaiThanhToanDTO1.loaiThanhToan === loaiThanhToanSelect) {
						danhSachLoaiThanhToanDTO = danhSachLoaiThanhToanDTO1;
						break;
					}
				}
			}
			if (danhSachLoaiThanhToanDTO != null) {
				// đa thêm hình thức thanh toán này rồi
				danhSachLoaiThanhToanDTO.tienLoaiThanhToan = danhSachLoaiThanhToanDTO.tienLoaiThanhToan + soTien;
				danhSachLoaiThanhToanDTOs[danhSachLoaiThanhToanDTOs.indexOf(danhSachLoaiThanhToanDTO)] = danhSachLoaiThanhToanDTO;
			} else {
				if ($scope.thanhToanDTO.khachThanhToan < $scope.thanhToanDTO.khachCanTra) {
					// chưa có hình thức thanh toán này
					var voucherId = 0;
					var voucherDetailId = 0;
					if (voucherDetailDTO !== undefined && voucherDetailDTO !== null) {
						voucherId = (voucherDetailDTO.voucherId);
						voucherDetailId = (voucherDetailDTO.id);
					}
					danhSachLoaiThanhToanDTO = {
							loaiThanhToan:loaiThanhToanSelect,
							tienLoaiThanhToan:soTien,
							voucherId:voucherId,
							voucherDetailId:voucherDetailId,
							voucherDetailCode:$scope.voucherDetailCode,
							giaTriPhieuThu:giaTriPhieuThu
					};
					danhSachLoaiThanhToanDTOs.push(danhSachLoaiThanhToanDTO);
				}

			}
			// tính lại số tiền còn lại cần phải thanh toán
			var total = 0;
			for (var i = 0; i < danhSachLoaiThanhToanDTOs.length; i++) {
				total += danhSachLoaiThanhToanDTOs[i].tienLoaiThanhToan;
			}
			if (total >= $scope.thanhToanDTO.khachCanTra) {
				soTien = 0;
			} else {
				soTien = $scope.thanhToanDTO.khachCanTra - total;
			}
			$scope.thanhToanDTO.soTien = soTien;
			$scope.thanhToanDTO.danhSachLoaiThanhToanDTOs = danhSachLoaiThanhToanDTOs;
			$scope.thanhToanDTO.khachThanhToan = total;
			var indexTab = findIndexTab();
			var item = $scope.tabs[indexTab].banHangDTO;
			item.khachDua = total;
			item.tienThua = item.canTra - item.khachDua;
			if ($scope.thanhToanDTO.khachThanhToan < $scope.thanhToanDTO.khachCanTra) {
				loadGiaDeXuat(item);
			}
		}
		
		$scope.showHinhThucThanhToan = function(item){
            var khachDuaNum = item.khachDua;
            try {
            	khachDuaNum = parseInt(item.khachDua.replace(/,/g, ""), 10);
			} catch (e) {
			}
			item.khachDua = khachDuaNum;
			var khachDua = item.khachDua;
			var soTien = khachDua > item.canTra ? (khachDua - item.canTra) : (item
					.canTra - item.khachDua);
			$scope.thanhToanDTO.soTien = soTien;
			if (khachDua != 0) {
				var danhSachLoaiThanhToanDTOs = item.danhSachLoaiThanhToanDTOs;
				$scope.thanhToanDTO.danhSachLoaiThanhToanDTOs = danhSachLoaiThanhToanDTOs;
			}
			$scope.thanhToanDTO.khachCanTra = item.canTra;
			$scope.thanhToanDTO.khachThanhToan = khachDua;
			if (khachDua == item.canTra) {
				$scope.giaDeXuats = [];
				$scope.giaDeXuats.push(0);
			} else {
				loadGiaDeXuat(item);
			}
			
			$('#dlg_khachthanhtoan').modal('show');
			clickBtnUpdateView();
		};
		
		function loadGiaDeXuat(item){
			$scope.giaDeXuats = [];
			var giaDeXuats = [];
			// add vô danh sách giá đề xuất
			var arrDonvi = [1000, 10000, 100000, 1000000];
			var check = false;
			for (var j = 0; j < arrDonvi.length; j++) {
				var d = arrDonvi[j];
				var canTra = item.canTra / d;
				if (item.khachDua - item.canTra < 0) {
					canTra = (item.canTra - item.khachDua) / d;
					// getKhachDua/10000 để lấy phần dư
					var phanDu1 = canTra - Math.floor(canTra);
					var priceMax = item.canTra;
					if (item.khachDua != 0) {
						priceMax = item.khachDua;
					}
					if (phanDu1 > 0) {
						if (!check) {
							// nếu đơn vị = 1000 thì set giá đề xuất theo đều
							// kiện
							if (j == 0) {
								if (phanDu1 > 0.5) {
									var giaDeXuat = (Math.floor(canTra) + 1) * d;
									priceMax = giaDeXuat;
									giaDeXuats.push(giaDeXuat);
								} else {
									var giaDeXuat = (Math.floor(canTra) + 0.5) * d;
									priceMax = giaDeXuat;
									giaDeXuats.push(giaDeXuat);
								}
							} else {
								if (priceMax < item.canTra && item.khachDua != 0) {
									if (item.khachDua >= item.canTra) {
										giaDeXuats.push(priceMax);
									}
								} else {
									giaDeXuats.push(item.canTra);
								}
							}
							check = true;
						}

						var phanDu2 = phanDu1 * 10;
						var phanDu2Int = roundCus(phanDu2,1);
						if (phanDu2Int <= 1) {
							var giaDeXuat = (canTra + 1 / 10) * d;
							if (giaDeXuat > priceMax) {
								priceMax = giaDeXuat;
								giaDeXuats.push(roundCus(giaDeXuat,0));
							}
						}
						if (phanDu2Int > 2 && phanDu2Int <= 5) {
							var index = 5 - phanDu2Int;
							for (var i = 1; i < index + 1; i++) {
								var giaDeXuat = (canTra + i / 10) * d;
								if (giaDeXuat > priceMax) {
									priceMax = giaDeXuat;
									giaDeXuats.push(roundCus(giaDeXuat,0));
								}
							}
						}
						if (phanDu2Int <= 2) {
							var index = 5 - phanDu2Int;
							var giaDeXuat = (canTra + index / 10) * d;
							if (giaDeXuat > priceMax) {
								priceMax = giaDeXuat;
								giaDeXuats.push( roundCus(giaDeXuat,0));
							}
						}
						if (phanDu2Int > 5) {
							var index = 10 - phanDu2Int;
							var giaDeXuat = (canTra + index / 10) * d;
							if (giaDeXuat > priceMax) {
								priceMax = giaDeXuat;
								giaDeXuats.push(roundCus(giaDeXuat,0));
							}
						}
						var menhGia = [1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000];
						for (var i = 0; i < menhGia.length; i++) {
							var e = menhGia[i];
							if (e > priceMax) {
								// nếu mệnh giá > giá đề xuất lớn nhất thì thêm
								// mệnh
								// giá vô danh sách giá đề xuất
								priceMax = e;
								giaDeXuats.push(e);
							} else {
								if (e < d) {
									var giaDeXuat = priceMax + e;
									var phanDu = giaDeXuat / d;
									if (phanDu < 1) {
										if (phanDu % 2 == 0) {
											if (giaDeXuat > priceMax) {
												priceMax = giaDeXuat;
												giaDeXuats.push(giaDeXuat);
											}
										}
									} else {
										if (Math.floor(phanDu) % 2 == 0) {
											if (giaDeXuat > priceMax) {
												priceMax = giaDeXuat;
												giaDeXuats.push(giaDeXuat);
											}
										}
									}
								} else {
									var checkMenhGia = e / (d);
									if (checkMenhGia > 0) {
										var soDu = Math.floor(canTra) + checkMenhGia;
										if (soDu % 5 == 0 || soDu % 2 == 0) {
											var giaDeXuat = (soDu) * d;
											if (giaDeXuat > priceMax) {
												priceMax = giaDeXuat;
												giaDeXuats.push(giaDeXuat);
											}
										}
									}
								}
							}
						}
						break;
					}
				}
			}
			$scope.giaDeXuats = giaDeXuats;
		}
		
		 // AngularJS controller
	    $scope.formatNumber = function(number) {
	        if (typeof number !== 'undefined' && number !== null) {
	            // Convert to string and remove any non-digit characters
	            var cleanNumber = String(number).replace(/[^0-9.-]+/g, '');

	            // Format the number with thousand separators
	            var formattedNumber = parseFloat(cleanNumber).toLocaleString('en-US');

	            return formattedNumber;
	        }

	        return null;
	    };
		
		$scope.changeKhachThanhToan = function(){
			var indexTab = findIndexTab();
			var banHangDTO = $scope.tabs[indexTab].banHangDTO;
			var khachDua = banHangDTO.khachDua;
			if(khachDua === undefined || khachDua === null || "" === khachDua){
				khachDua = 0;
			}
			var khachDuaNumber = khachDua;
			try {
				khachDuaNumber = parseInt(khachDua.replace(/,/g, ""), 10);
			} catch (e) {
			}
			khachDua = khachDuaNumber;
			banHangDTO.khachDua = khachDuaNumber;
			var tienThua = khachDuaNumber - banHangDTO.canTra;
			var danhSachLoaiThanhToanDTOs = banHangDTO.danhSachLoaiThanhToanDTOs;
			var checkAdd = false;
			if (danhSachLoaiThanhToanDTOs !== undefined && danhSachLoaiThanhToanDTOs !== null 
					&& danhSachLoaiThanhToanDTOs.length > 0) {
				if (danhSachLoaiThanhToanDTOs.length == 1) {
					var danhSachLoaiThanhToanDTO = danhSachLoaiThanhToanDTOs[0];
					danhSachLoaiThanhToanDTO.tienLoaiThanhToan = khachDua;
				} else {
					danhSachLoaiThanhToanDTOs = [];
					checkAdd = true;
				}
			} else {
				checkAdd = true;
			}
			if (checkAdd) {
				if (danhSachLoaiThanhToanDTOs === undefined || danhSachLoaiThanhToanDTOs === null) {
					danhSachLoaiThanhToanDTOs = [];
				}
				var loaiThanhToan = null;
				for (var i = 0; i < $scope.loaiThanhToans.length; i++) {
					if ($scope.loaiThanhToans[i].code === THANH_TOAN_TIEN_MAT) {
						loaiThanhToan = $scope.loaiThanhToans[i];
						break;
					}
				}
				var danhSachLoaiThanhToanDTO = {
						loaiThanhToan:loaiThanhToan,
						taiKhoanNganHang:null,
						tienLoaiThanhToan:khachDua
				};
				danhSachLoaiThanhToanDTOs.push(danhSachLoaiThanhToanDTO);
			}
			banHangDTO.danhSachLoaiThanhToanDTOs = danhSachLoaiThanhToanDTOs;
			banHangDTO
					.loaiThanhToanNames = findLoaiThanhToanNames(danhSachLoaiThanhToanDTOs);
			banHangDTO
					.loaiThanhToanCodes = findLoaiThanhToanCodes(danhSachLoaiThanhToanDTOs);

			banHangDTO.tienThua = tienThua;
			
			try {
				var numberKhachDua = banHangDTO.khachDua;
			    if (typeof numberKhachDua !== 'undefined' && numberKhachDua !== null) {
			        // Convert to string and remove any non-digit characters
			        var cleanNumber = parseInt(numberKhachDua);
			        // Format the number with thousand separators
			        var formattedNumber = cleanNumber.toLocaleString('en-US');
			        banHangDTO.khachDua = formattedNumber;
			    }
			} catch(ecv) { 
			}
			
			$scope.tabs[indexTab].banHangDTO = banHangDTO;
			
			 if (khachDua == 0) {
				 utilityLib.settingCayBangGiaCanTT(banHangDTO); 
			 } else {
				 try {
					 setTimeout(function (){ utilityLib.sendCayBanGiaKhachThanhToan(banHangDTO);}, 500);
					 setTimeout(function (){ utilityLib.sendCayBanGiaTienThuaTraKhach(banHangDTO);}, 750);
				 } catch(e) { 
				 } 
			}
			 
			try {
				settingCookie($scope.tabs);
			} catch (e) {
			}
//			gửi sang màn hình phụ
			sendBroadcast(banHangDTO);
		};
		
		$scope.closeChonHangKhuyenMai = function(action){
			$scope.productDTO8ChonHangKhuyenMais = [];
			chuongTrinhKhuyenMaiSelect = null;
			$scope.soLuongMuaDTOs = [];
			if ('close' === action) {
				$('#dlg_chonhangkhuyenmai').modal('hide');
			}
		};
		
		$scope.chooseHangKhuyenMai = function(){
			var soLuongMuaDTO = null;
			var soLuongMuaDTOs = $scope.soLuongMuaDTOs;
			for (var i = 0; i < soLuongMuaDTOs.length; i++) {
				if (soLuongMuaDTOs[i].choose) {
					soLuongMuaDTO = soLuongMuaDTOs[i];
				}
			}
			var productDTO8ChonHangKhuyenMais = $scope.productDTO8ChonHangKhuyenMais;
			var productDTO8Choose = [];
			for (var i = 0; i < productDTO8ChonHangKhuyenMais.length; i++) {
				if (productDTO8ChonHangKhuyenMais[i].choose) {
					productDTO8ChonHangKhuyenMais[i].quantityKm = 0;
					productDTO8Choose.push(productDTO8ChonHangKhuyenMais[i]);
				}
			}
			if ((productDTO8ChonHangKhuyenMais.length > 0 && productDTO8Choose.length == 0)
					|| (soLuongMuaDTOs.length > 0 && soLuongMuaDTO == null)) {
				dangerToast('Chưa chọn chương trình khuyến mãi!');
				return;
			}
			var productDTO6Main = banHangDetailDTOChooseKM.productCokieDTO;
			var categoryId = productDTO6Main.categoryId;
			var indexTab = findIndexTab();
			var banHangDTO = $scope.tabs[indexTab].banHangDTO;
			var banHangDetailDTOs = banHangDTO.banHangDetailDTOs;
			if (soLuongMuaDTO != null) {
				/*
				 * long chuongTrinhKhuyenMaiDetailId =
				 * soLuongMuaDTO.getChuongTrinhKhuyenMaiDetailId();
				 * ChuongTrinhKhuyenMaiDetail chuongTrinhKhuyenMaiDetail =
				 * chuongTrinhKhuyenMaiDetailService
				 * .findById(chuongTrinhKhuyenMaiDetailId); String
				 * productCodekiot = productDTO6Main.getCodekiot();
				 * BanHangDetailDTO banHangDetailDTO =
				 * banHangDetailDTOs.stream() .filter(p ->
				 * productCodekiot.equals(p.getProductCokieDTO().getCodekiot())).findAny().orElse(null);
				 * int index = banHangDetailDTOs.indexOf(banHangDetailDTO); if
				 * (categoryId == null) { SanPham sanPham =
				 * productService.findById(productDTO6Main.getId()); if (sanPham !=
				 * null) { Category category = sanPham.getCategory(); if
				 * (category != null) { categoryId = category.getId(); } else {
				 * categoryId = 0L; } } }
				 * 
				 * String categoryIdStrTang =
				 * chuongTrinhKhuyenMaiDetail.getCategoryIdStrTang(); if
				 * (categoryIdStrTang != null && !"".equals(categoryIdStrTang)) { }
				 */

			} else {
				// double quantityMua = banHangDetailDTOChooseKM.getQuantity();
				var productDTO82 = productDTO8Choose[0];
				productDTO82.quantityKm = chuongTrinhKhuyenMaiSelect.quantityKMTotal;
				productDTO8Choose[0] = productDTO82;

				chuongTrinhKhuyenMaiSelect.productDTO8sTang = productDTO8Choose;
				var id = chuongTrinhKhuyenMaiSelect.id;
				var chuongTrinhKhuyenMai = null;
				var chuongTrinhKhuyenMails = $scope.chuongTrinhKhuyenMails;
				for (var i = 0; i < chuongTrinhKhuyenMails.length; i++) {
					if(id === chuongTrinhKhuyenMails[i].id){
						chuongTrinhKhuyenMai = chuongTrinhKhuyenMails[i];
					}
				}
				if (chuongTrinhKhuyenMai != null) {
					var index = chuongTrinhKhuyenMails.indexOf(chuongTrinhKhuyenMai);
					chuongTrinhKhuyenMails[index] = chuongTrinhKhuyenMaiSelect;
				}
			}
			$scope.closeChonHangKhuyenMai('close');
		}
		
		$scope.updateChooseChuongTrinh = function(chuongTrinhKhuyenMai){
			var choose = chuongTrinhKhuyenMai.choose;
				var chuongTrinhKMs = $scope.chuongTrinhKhuyenMails;
				if (choose) {
					for (var i = 0; i < chuongTrinhKMs.length; i++) {
						if(chuongTrinhKMs[i].choose && chuongTrinhKMs[i].id !== chuongTrinhKhuyenMai.id){
							chuongTrinhKMs[i].choose = false;
						}
					}
				} else {
					chuongTrinhKhuyenMai.setChoose(false);
				}
		};
		
		/* xác nhận chọn khuyến mãi */
		$scope.chooseChuongTrinhKm = function(){
			var productDTO6Main = banHangDetailDTOChooseKM.productCokieDTO;
			var productCodekiot = productDTO6Main.codekiot;
			var indexTab = findIndexTab();
			var banHangDTO = $scope.tabs[indexTab].banHangDTO;
			var banHangDetailDTOs = banHangDTO.banHangDetailDTOs;
			var banHangDetailDTO = null;
			for (var i = 0; i < banHangDetailDTOs.length; i++) {
				if(productCodekiot === banHangDetailDTOs[i].productCokieDTO.codekiot){
					banHangDetailDTO = banHangDetailDTOs[i];
				}
			}
			var index = banHangDetailDTOs.indexOf(banHangDetailDTO);
			var banHangKhuyenMaiDTOs = [];
			var chuongTrinhKhuyenMails = $scope.chuongTrinhKhuyenMails;
			var chuongTrinhKhuyenMaisChoose = null;
			for (var i = 0; i < chuongTrinhKhuyenMails.length; i++) {
				if(chuongTrinhKhuyenMails[i].choose){
					chuongTrinhKhuyenMaisChoose = chuongTrinhKhuyenMails[i];
				}
			}
			if (chuongTrinhKhuyenMaisChoose == null) {
				banHangDetailDTO.banHangKhuyenMaiDTOs = banHangKhuyenMaiDTOs;
				banHangDetailDTOs[index] = banHangDetailDTO;
				banHangDTO.banHangDetailDTOs = banHangDetailDTOs;
				settingBanHangDetailDTO(banHangDTO);
				$scope.closeChuongtrinhkhuyenmai('close');
				dangerToast('Không áp dụng chương trình khuyến mãi!');
				return;
			}
			var branchId = banHangDTO.categoryInventory.branchId;
			var kmNhomHang = false;
				var chuongTrinhKhuyenMai = chuongTrinhKhuyenMaisChoose;
				var hinhThucKhuyenMaiDetailCode = chuongTrinhKhuyenMai.hinhThucKhuyenMaiDetailCode;
				
				/*
				 * id:chuongTrinhKhuyenMaiId,
				 * code:items[0].chuongTrinhKhuyenMaiCode,
				 * name:items[0].chuongTrinhKhuyenMaiName, khuyenMaiNote:null,
				 * quantityKMTotal: 0, productDTO8sTang:[], choose: false,
				 * hinhThucKhuyenMaiName:items[0].hinhThucKhuyenMaiName,
				 * hinhThucKhuyenMaiDetailName:items[0].hinhThucKhuyenMaiDetailName,
				 * hangTangKhongNhanSoLuong:items[0].hangTangKhongNhanSoLuong,
				 * hinhThucKhuyenMaiDetailCode:items[0].hinhThucKhuyenMaiDetailCode
				 */
				
				if (HINH_THUC_KM_THEO_SL_MUA === hinhThucKhuyenMaiDetailCode) {

				} else {
					var chuongTrinhKhuyenMaiId = chuongTrinhKhuyenMai.id;
					var chuongTrinhKhuyenMaiName = chuongTrinhKhuyenMai.name;
					var hangTangKhongNhanSoLuong = chuongTrinhKhuyenMai.hangTangKhongNhanSoLuong;
					var banHangKhuyenMaiDetailDTOs = [];
					var productDTO8Tangs = chuongTrinhKhuyenMai.productDTO8sTang;
					if (productDTO8Tangs == null) {
						dangerToast('Không có dữ liệu sản phẩm khuyến mãi!');
						return;
					}
					var productDTO6sKM = [];
					for (var i = 0; i < productDTO8Tangs.length; i++) {
						for (var j = 0; j < $scope.data.length; j++) {
							if(productDTO8Tangs[i].id === $scope.data[j].id){
								productDTO6sKM.push($scope.data[j]);
								break;
							}
						}
					}
					if (productDTO6sKM != null && productDTO6sKM.length > 0) {
						// kiểm tra xem số lượng hàng km có = 0
						for (var i = 0; i < productDTO6sKM.length; i++) {
							var productDTO6 = productDTO6sKM[i];
							var productDTO8 = null
							for (var j = 0; j < productDTO8Tangs.length; j++) {
								if (productDTO8Tangs[j].id === productDTO6.id) {
									productDTO8 = productDTO8Tangs[j];
									break;
								}
							}
						}
						
						for (var i = 0; i < productDTO6sKM.length; i++) {
							var productDTO6 = productDTO6sKM[i];
							var productDTO8 = null
							for (var j = 0; j < productDTO8Tangs.length; j++) {
								if (productDTO8Tangs[j].id === productDTO6.id) {
									productDTO8 = productDTO8Tangs[j];
									var quantityKM = productDTO8.quantityKm;
									if(quantityKM === undefined || quantityKM === null || quantityKM === 0){
										var msg = productDTO6.codekiot + ' - ' + productDTO6.tenhang + ' có số lượng khuyến mãi = 0. Vui lòng kiểm tra lại.';
										dangerToast(msg);
										return;
									}
									break;
								}
							}
							var quantityKM = 0;
							if (productDTO8 != null) {
								var price = 0;
								var total = 0;
								var giaBan = productDTO6.giaban;
								var typeDiscount = productDTO8.typeDiscount;
								if (typeDiscount !== undefined && typeDiscount !== null) {
									var discount = 0;
									switch (typeDiscount) {
									case $scope.PERCENT:
										discount = productDTO8.percentDiscount * giaBan / 100;
										price = giaBan - discount;
										break;
									case $scope.VND:
										discount = productDTO8.discount;
										price = giaBan - discount;
										break;
									}
									total = giaBan * quantityKM - discount;
									if (!hangTangKhongNhanSoLuong) {
										total = giaBan * quantityKM - discount * quantityKM;
									}
								}
								quantityKM = productDTO8.quantityKm;
								kmNhomHang = productDTO8.haveCategoryIdStrMua;
								var banHangDetailKhuyenMaiDTO = {
										productCokieDTO:productDTO6,
										quantity:quantityKM,
										unitPrice:giaBan,
										typeDiscount:typeDiscount,
										discount:discount,
										percentDiscount:productDTO8.percentDiscount,
										price:price,
										total:total,
										chuongTrinhKhuyenMaiId:chuongTrinhKhuyenMaiId,
										chuongTrinhKhuyenMaiName:chuongTrinhKhuyenMaiName
								};
								banHangKhuyenMaiDetailDTOs.push(banHangDetailKhuyenMaiDTO);
							}
						}
					}
					if (banHangKhuyenMaiDetailDTOs !== null && banHangKhuyenMaiDetailDTOs.length > 0) {
						var banHangKhuyenMaiDTO = {
								chuongTrinhKhuyenMaiId:chuongTrinhKhuyenMai.id,
								chuongTrinhKhuyenMaiName:chuongTrinhKhuyenMai.name,
								banHangKhuyenMaiDetailDTOs:banHangKhuyenMaiDetailDTOs,
								hangTangKhongNhanSoLuong:hangTangKhongNhanSoLuong
						};
						banHangKhuyenMaiDTOs.push(banHangKhuyenMaiDTO);
					}
				}
				for (var i = 0; i < banHangDetailDTOs.length; i++) {
					banHangDetailDTOs[i].kmNhomHang = kmNhomHang;
				}
			banHangDetailDTO.banHangKhuyenMaiDTOs = banHangKhuyenMaiDTOs;
			banHangDetailDTOs[index] = banHangDetailDTO;
			banHangDTO.banHangDetailDTOs = banHangDetailDTOs;
			settingBanHangDetailDTO(banHangDTO);
			$scope.closeChuongtrinhkhuyenmai('close');
		};
		/* click vào chọn quà khuyến mãi */
		$scope.chonQuaKhuyenMai = function(item){
			$scope.productDTO8ChonHangKhuyenMais = [];
			$scope.soLuongMuaDTOs = [];
			if (!item.choose) {
				dangerToast('Chưa chọn chương trình khuyến mãi!');
				return;
			}
			var productDTO6 = banHangDetailDTOChooseKM.productCokieDTO;
			var productCodekiot = productDTO6.codekiot;
			var categoryId = productDTO6.categoryId;
			if (categoryId === undefined || categoryId === null) {
				var sanPham = null;
				getProductLixById(productDTO6.id).then((data) => {
				if(data !== undefined){
					sanPham = JSON.parse(data);
					}
				});
				if (sanPham != null) {
					var categoryIdSearch = sanPham.categoryId;
					if (categoryIdSearch != undefined && categoryIdSearch != null) {
						categoryId = categoryIdSearch;
					} else {
						categoryId = 0;
					}
				}
			}
			var chuongTrinhKhuyenMaiId = item.id;
			var chuongTrinhKhuyenMaiDetailDTOsSearch = $scope.chuongTrinhKhuyenMaiDetails;
			var chuongTrinhKhuyenMaiDetails = [];
			for (var i = 0; i < chuongTrinhKhuyenMaiDetailDTOsSearch.length; i++) {
				if (chuongTrinhKhuyenMaiId === chuongTrinhKhuyenMaiDetailDTOsSearch[i].chuongTrinhKhuyenMaiId) {
					var categoryIdStrMuaAll = chuongTrinhKhuyenMaiDetailDTOsSearch[i].categoryIdStrMuaAll;
					if(categoryIdStrMuaAll !== undefined && categoryIdStrMuaAll.includes(',' + categoryId + ',')){
						chuongTrinhKhuyenMaiDetails.push(chuongTrinhKhuyenMaiDetailDTOsSearch[i]);
					}else{
						var productCodekiotStrMua = chuongTrinhKhuyenMaiDetailDTOsSearch[i].productCodekiotStrMua;
						if(productCodekiotStrMua !== undefined && productCodekiotStrMua.includes(','+productCodekiot+',')){
							chuongTrinhKhuyenMaiDetails.push(chuongTrinhKhuyenMaiDetailDTOsSearch[i]);
						}
					}
				}
			}
			var hinhThucKhuyenMaiDetailCode = item.hinhThucKhuyenMaiDetailCode;
			if (HINH_THUC_KM_THEO_SL_MUA === hinhThucKhuyenMaiDetailCode) {
				for (var i = 0; i < chuongTrinhKhuyenMaiDetails.length; i++) {
					var soLuongJson = chuongTrinhKhuyenMaiDetail.soLuongMuaDTOJson;
					if (soLuongJson != null && soLuongJson !== undefined) {
						var soLuongMuaDTOArr = JSON.parse(soLuongJson);
						if (soLuongMuaDTOArr != null) {
							for (var j = 0; j < soLuongMuaDTOArr.length; j++) {
								soLuongMuaDTO.chuongTrinhKhuyenMaiDetailId = chuongTrinhKhuyenMaiDetail.id;
								soLuongMuaDTOs.add(soLuongMuaDTO);
							}
						}
					}
				}
				chuongTrinhKhuyenMaiSelect = item;
				// error(context, "Nhấn 'Tiếp tục' để áp dụng khuyến mãi này");
// PrimeFaces.current().executeScript("PF('wid_chonhangkhuyenmai').show();");
				return;
			}
			var hangTangKhongNhanSoLuong = item.hangTangKhongNhanSoLuong;
			var categoryInventorySelect = $scope.categoryInventorySelect;
			for (var i = 0; i < chuongTrinhKhuyenMaiDetails.length; i++) {
				var chuongTrinhKhuyenMaiDetail = chuongTrinhKhuyenMaiDetails[i];
				var quantityMua = chuongTrinhKhuyenMaiDetail.quantityMua;
				var haveCategoryIdStrMua = false;
				var categoryIdStrMua = chuongTrinhKhuyenMaiDetail.categoryIdStrMuaAll;
				if(categoryIdStrMua !== undefined && categoryIdStrMua !== null && categoryIdStrMua !== ''){
					haveCategoryIdStrMua = true;
				}
				var quantityTang = chuongTrinhKhuyenMaiDetail.quantityTang;
				var hangTangKhongNhanSoLuong = chuongTrinhKhuyenMaiDetail.hangTangKhongNhanSoLuong;
				var discount = chuongTrinhKhuyenMaiDetail.discount;
				var percentDiscount = chuongTrinhKhuyenMaiDetail.percentDiscount;
				var typeDiscount = chuongTrinhKhuyenMaiDetail.typeDiscount;
					var productDTO8sTang = JSON.parse(chuongTrinhKhuyenMaiDetail.objectJsonTang);
					var categoryIdStrTang = chuongTrinhKhuyenMaiDetail.categoryIdStrTangAll;
					if (categoryIdStrTang !== undefined && categoryIdStrTang !== null && "" !== categoryIdStrTang) {
						// là nhóm sản phẩm373
						var cateIds = [];
						for (var j = 0; j < productDTO8sTang.length; j++) {
							cateIds.push(productDTO8sTang[j].id);
						}
						var productDTO8sSearch = [];
						// tìm sản phẩm theo cateId
						for (var j = 0; j < $scope.data.length; j++) {
							try {
								var categoryIdSearch = $scope.data[j].categoryId;
								for (var z = 0; z < cateIds.length; z++) {
									if (categoryIdSearch === cateIds[z]) {
										var product = $scope.data[j];
										var inventory = product.quantity;
										
										// code old
										/*
										 * try { var inventories =
										 * JSON.parse(product.inventoriesJson);
										 * var price = product.giaban; for (var
										 * x = 0; x < inventories.length; x++) {
										 * if (inventories[x].branchId ===
										 * categoryInventorySelect.branchId) {
										 * inventory = inventories[x].onHand;
										 * break; } } } catch (e) { }
										 */
										var productDTO8 = {
												id:product.id,
												codekiot: product.codekiot,
												name: product.tenhang,
												unit:product.unit,
												price:price,
												nameView: product.codekiot + ' - ' + product.tenhang + ' (' + product.unit + ') ',
												cateId:product.categoryId,
												path:product.path,
												inventory:inventory,
												quantityMuaKM: quantityMua,
												haveCategoryIdStrMua : haveCategoryIdStrMua,
												quantityTang : quantityTang,
												hangTangKhongNhanSoLuong : hangTangKhongNhanSoLuong,
												discount : discount,
												percentDiscount : percentDiscount,
												typeDiscount : typeDiscount
										};
										productDTO8sSearch.push(productDTO8);
									}
								}
							} catch (e) {
							}
						}
						for (var j = 0; j < productDTO8sTang.length; j++) {
							// được gán tạm vào biến product bên chương trình
							// khuyến mãi
							var productDTO8 = productDTO8sTang[j];
							var cateId = productDTO8.id;
							for (var z = 0; z < productDTO8sSearch.length; z++) {
								if (cateId === productDTO8sSearch[z].cateId) {
									$scope.productDTO8ChonHangKhuyenMais.push(productDTO8sSearch[z]);
								}
							}
						}
					} else {
						var productIds = [];
						for (var j = 0; j < productDTO8sTang.length; j++) {
							productIds.push(productDTO8sTang[j].id);
						}
						for (var j = 0; j < $scope.data.length; j++) {
							var product = $scope.data[j];
							for (var z = 0; z < productIds.length; z++) {
								if (product.id === productIds[z]) {
									var inventory = product.quantity;
									var price = product.giaban;
									
									// code old
									/*
									 * try { var inventories =
									 * JSON.parse(product.inventoriesJson); for
									 * (var x = 0; x < inventories.length; x++) {
									 * if (inventories[x].branchId ===
									 * categoryInventorySelect.branchId) {
									 * inventory = inventories[x].onHand; price =
									 * inventories[x].cost; break; } } } catch
									 * (e) { }
									 */
									var productDTO8 = {
											id:product.id,
											codekiot: product.codekiot,
											name: product.tenhang,
											unit:product.unit,
											price:price,
											nameView: product.codekiot + ' - ' + product.tenhang + ' (' + product.unit + ') ',
											cateId:product.categoryId,
											path:product.path,
											inventory:inventory,
											quantityMuaKM: quantityMua,
											haveCategoryIdStrMua : haveCategoryIdStrMua,
											quantityTang : quantityTang,
											hangTangKhongNhanSoLuong : hangTangKhongNhanSoLuong,
											discount : discount,
											percentDiscount : percentDiscount,
											typeDiscount : typeDiscount
									};
									$scope.productDTO8ChonHangKhuyenMais.push(productDTO8);
								}
							}
						}
					}
			}
			chuongTrinhKhuyenMaiSelect = item;
			$('#dlg_chonhangkhuyenmai').modal('show'); // Show the modal dialog
		};
		
		$scope.closeChuongtrinhkhuyenmai = function(action){
			chuongTrinhKhuyenMaiSelect = null;
			$scope.productDTO8ChonHangKhuyenMais = [];
			$scope.soLuongMuaDTOs = [];
			if('close' === action){
				$('#dialogChuongTrinhKm').modal('hide'); // Show the modal
															// dialog
			}
		};
		
		$scope.openDialogChuongTrinhKm = function(item1){
			// tải danh sách chương trình khuyến mãi
			$scope.chuongTrinhKhuyenMails = [];
			var productDTO62 = item1.productCokieDTO;
			var categoryId = productDTO62.categoryId;
			if (categoryId === undefined || categoryId === null) {
				var sanPham = null;
				getProductLixById(productDTO62.id).then((data) => {
				if(data !== undefined){
					sanPham = JSON.parse(data);
					}
				});
				if (sanPham != null) {
					var categoryIdSearch = sanPham.categoryId;
					if (categoryIdSearch != undefined && categoryIdSearch != null) {
						categoryId = categoryIdSearch;
					} else {
						categoryId = 0;
					}
				}
			}
			productDTO62.categoryId = categoryId;
			item1.productCokieDTO = productDTO62;
			var indexTab = findIndexTab();
			var banHangDTO = $scope.tabs[indexTab].banHangDTO;
			var productCodeKiot = productDTO62.codekiot;
			var chuongTrinhKhuyenMaiDetailDTOsMain = $scope.chuongTrinhKhuyenMaiDetails;
			var now = new Date(banHangDTO.date);
			var currentHour = now.getHours();
			var chuongTrinhKhuyenMaiDetailDTOs = [];
			for (var i = 0; i < chuongTrinhKhuyenMaiDetailDTOsMain.length; i++) {
				var chuongTrinhKhuyenMaiDetail = chuongTrinhKhuyenMaiDetailDTOsMain[i];
				if((chuongTrinhKhuyenMaiDetail.productCodekiotStrMua !== undefined && chuongTrinhKhuyenMaiDetail.productCodekiotStrMua.includes(','+productCodeKiot+',')) || 
						(chuongTrinhKhuyenMaiDetail.categoryIdStrMuaAll !== undefined && chuongTrinhKhuyenMaiDetail.categoryIdStrMuaAll.includes(','+categoryId+','))){
// (chuongTrinhKhuyenMaiDetail.soLuongMuaDTOJson !== undefined &&
// chuongTrinhKhuyenMaiDetail.soLuongMuaDTOJson !== null)
					var startDate = utilityLib.convertStringToDateTime(chuongTrinhKhuyenMaiDetail.startDate);
					var endDate = utilityLib.convertStringToDateTime(chuongTrinhKhuyenMaiDetail.endDate);
					if (now >= startDate && now <= endDate) {
						if(chuongTrinhKhuyenMaiDetail.gioStr === undefined 
								|| chuongTrinhKhuyenMaiDetail.gioStr === null 
								|| chuongTrinhKhuyenMaiDetail.gioStr.includes(',' + currentHour + ',')){
							chuongTrinhKhuyenMaiDetailDTOs.push(chuongTrinhKhuyenMaiDetail);
						}
					}
				}
			}
			// thay đổi từ chuongTrinhKhuyenMaisTemp sang
			// chuongTrinhKhuyenMaiDetailDTOs;
			if (chuongTrinhKhuyenMaiDetailDTOs == null || chuongTrinhKhuyenMaiDetailDTOs.length == 0) {
				item1.banHangKhuyenMaiDTOs = null;
				dangerToast('Không có dữ liệu khuyến mãi!');
				return;
			}
			var banHangKhuyenMaiDTOs = item1.banHangKhuyenMaiDTOs;
			if(banHangKhuyenMaiDTOs !== undefined && banHangKhuyenMaiDTOs !== null){
				var typeSanPhamMua = $scope.TYPE_SAN_PHAM_MUA;
				var banHangDetailDTOs = banHangDTO.banHangDetailDTOs;
				var chuongTrinhKhuyenMaisGroup = chuongTrinhKhuyenMaiDetailDTOs.reduce(function (result, item) {
				  if (!result[item.chuongTrinhKhuyenMaiCode]) {
				    result[item.chuongTrinhKhuyenMaiCode] = [];
				  }
				  result[item.chuongTrinhKhuyenMaiCode].push(item);
				  return result;
				}, {});
			// Iterate over the keys (codes)
			for (var code in chuongTrinhKhuyenMaisGroup) {
			  if (chuongTrinhKhuyenMaisGroup.hasOwnProperty(code)) {
			    var items = chuongTrinhKhuyenMaisGroup[code];
			    var chuongTrinhKhuyenMaiId = items[0].chuongTrinhKhuyenMaiId;
			    var chuongTrinhKhuyenMai = new ChuongTrinhKhuyenMai(
			    		chuongTrinhKhuyenMaiId,
					    items[0].chuongTrinhKhuyenMaiCode,
					    items[0].chuongTrinhKhuyenMaiName,
					    null,
					    0,
					    [],
					    false,
					    items[0].hinhThucKhuyenMaiName,
					    items[0].hinhThucKhuyenMaiDetailName,
					    items[0].hangTangKhongNhanSoLuong,
					    items[0].hinhThucKhuyenMaiDetailCode,
					    null,
					    0,
					    false,
					    0,
					    0
				);
			    // Process or display the items for each code
			    var khuyenMaiNote = '';
			    var quantityKMTotal = 0;
			    for (var i = 0; i < items.length; i++) {
			      var chuongTrinhKhuyenMaiDetailDTO = items[i];
			      var quantityMua = 0;
			      var typeMua = chuongTrinhKhuyenMaiDetailDTO.loaiKMMua;
					switch (typeMua) {
					case typeSanPhamMua:
						var productCodekiotStrMua = chuongTrinhKhuyenMaiDetailDTO.productCodekiotStrMua;
						var banHangDetailDTOs2 = [];
						for (var j = 0; j < banHangDetailDTOs.length; j++) {
							if(productCodekiotStrMua.includes("," + banHangDetailDTOs[j].productCokieDTO.codekiot
									+ ",")){

								quantityMua += banHangDetailDTOs[j].quantity;
							}
						}
						break;
					default:
						if (categoryId != null) {
							// tìm số lượng mua của tất cả các sản phẩm thuộc
							// nhóm hàng mua
							var categoryStrIdMuaAll = chuongTrinhKhuyenMaiDetailDTO.categoryIdStrMuaAll;
							var categoryIdMuaArr = categoryStrIdMuaAll.split(",");
							for (var j = 0; j < categoryIdMuaArr.length; j++) {
								var idStr = categoryIdMuaArr[j];
								var categoryIdSS = parseInt(idStr);
								if (isNaN(categoryIdSS) === false) {
									for (var z = 0; z < banHangDetailDTOs.length; z++) {
										if(categoryIdSS === banHangDetailDTOs[z].productCokieDTO.categoryId){
											quantityMua += banHangDetailDTOs[z].quantity;
										}
									}
								}
							}
						}
						break;
					}
					// kiểm tra xem là khu
					var quantityMuaKM = chuongTrinhKhuyenMaiDetailDTO.quantityMua;
					if (quantityMuaKM <= quantityMua) {
						// kiểm tra xem có nhân theo số lượng mua không
						var quantityKM = chuongTrinhKhuyenMaiDetailDTO.quantityTang;
						var hangTangKhongNhanSoLuong = chuongTrinhKhuyenMaiDetailDTO.hangTangKhongNhanSoLuong;
						if (!hangTangKhongNhanSoLuong) {
							var phanDu = quantityMua / quantityMuaKM;
							var phanNguyen = parseInt(phanDu);
							if (phanNguyen > 1) {
								// phanNguyen = phanNguyen - 1;
								quantityKM = phanNguyen * quantityKM;
							}
						}
						quantityKMTotal += quantityKM;
						khuyenMaiNote = khuyenMaiNote + 'Số lượng KM: ' + utilityLib.formatNumber(quantityKM) + ' sản phẩm. ';
					}
			    }
			    chuongTrinhKhuyenMai.khuyenMaiNote = khuyenMaiNote;
				chuongTrinhKhuyenMai.quantityKMTotal = quantityKMTotal;
				var banHangKhuyenMaiDTOs2 = [];
				for (var i = 0; i < banHangKhuyenMaiDTOs.length; i++) {
					var banHangKhuyenMaiDTO = banHangKhuyenMaiDTOs[i];
					if(chuongTrinhKhuyenMaiId === banHangKhuyenMaiDTO.chuongTrinhKhuyenMaiId){
						banHangKhuyenMaiDTOs2.push(banHangKhuyenMaiDTO);
					}
				}
				if (banHangKhuyenMaiDTOs2 !== null && banHangKhuyenMaiDTOs2.length > 0) {
					var productDTO8sTang = [];
					for (var i = 0; i < banHangKhuyenMaiDTOs2.length; i++) {
						var banHangKhuyenMaiDetailDTOs = banHangKhuyenMaiDTO.banHangKhuyenMaiDetailDTOs;
						if (banHangKhuyenMaiDetailDTOs !== undefined && banHangKhuyenMaiDetailDTOs !== null) {
							for (var j = 0; j < banHangKhuyenMaiDetailDTOs.length; j++) {
								var banHangKhuyenMaiDetailDTO = banHangKhuyenMaiDetailDTOs[j];
								var productDTO63 = banHangKhuyenMaiDetailDTO.productCokieDTO;
								var codekiot = productDTO63.codekiot;
								var name = productDTO63.tenhang;
								var unit = productDTO63.unit;
								var productDTO8 = {
										id:productDTO63.id,
										codekiot:codekiot,
										name:name,
										unit:unit,
										price:productDTO63.giaban,
										cateId:productDTO63.categoryId,
										path:productDTO63.path,
										inventory:productDTO63.quantity,
										nameView: codekiot + ' - ' + name + ' (' + unit + ') ',
										quantityKm:banHangKhuyenMaiDetailDTO.quantity
								};
								productDTO8sTang.push(productDTO8);
							}
						}
					}
					chuongTrinhKhuyenMai.productDTO8sTang = productDTO8sTang;
					chuongTrinhKhuyenMai.choose = true;
				}
				
			    $scope.chuongTrinhKhuyenMails.push(chuongTrinhKhuyenMai);
			  }
			}
			}
			banHangDetailDTOChooseKM = item1;
			$('#dialogChuongTrinhKm').modal('show'); // Show the modal dialog
		}
		
		$scope.openDialogAddCustomer = function() {
		      $('#dialogAddCustomer').modal('show'); // Show the modal dialog
		  };
		  $scope.dynamicPopoverBanHangDTODiscount = {
				    templateUrl: 'myPopoverTemplateBanHangDTODiscount.html',
				    banHangDTO:null,
				    title:'Giảm giá hóa đơn'
			};
		$scope.selectBanHangDTODiscount = function(banHangDTO){
			$scope.dynamicPopoverBanHangDTODiscount.banHangDTO = banHangDTO;
		};
		
		$scope.calculatorPercentDiscountBanHang = function(){
			var banHangDTOSelect = $scope.dynamicPopoverBanHangDTODiscount.banHangDTO;
			var tongTien = banHangDTOSelect.total;
			var percentDiscount = banHangDTOSelect.discount * 100 / tongTien;
			banHangDTOSelect.percentDiscount = roundCus(percentDiscount,0);
			banHangDTOSelect.totalDiscount = banHangDTOSelect.discount;
			settingBanHangDTODiscount(banHangDTOSelect);
			$scope.dynamicPopoverBanHangDTODiscount.banHangDTO = banHangDTOSelect;
			/*
			 * settingCayBangGiaGiamGiaHD(); settingCayBangGiaKhachTT();
			 */
		};
		$scope.calculatorDiscountBanHang = function(){
			var banHangDTOSelect = $scope.dynamicPopoverBanHangDTODiscount.banHangDTO;
			var tongTien = banHangDTOSelect.total;
			var discount = banHangDTOSelect.percentDiscount * tongTien / 100;
			banHangDTOSelect.discount = roundCus(discount,0);
			banHangDTOSelect.totalDiscount = banHangDTOSelect.discount;
			
			settingBanHangDTODiscount(banHangDTOSelect);
			$scope.dynamicPopoverBanHangDTODiscount.banHangDTO = banHangDTOSelect;
			
			/* settingCayBangGiaKhachTT(); */
		};
		$scope.showTypeDiscountBanHang = function(){
			var banHangDTOSelect = $scope.dynamicPopoverBanHangDTODiscount.banHangDTO;
			var tongTien = banHangDTOSelect.total;
			switch (banHangDTOSelect.typeDiscount) {
			case "vnd":
				var discount = banHangDTOSelect.percentDiscount * tongTien / 100;
				banHangDTOSelect.discount = roundCus(discount, 0);
				break;

			default:
				try {
					banHangDTOSelect.percentDiscount = 0;
					if (tongTien != 0) {
						var percentDiscount = banHangDTOSelect.discount * 100 / tongTien;
						banHangDTOSelect.percentDiscount = roundCus(percentDiscount, 0);
					}
				} catch (e) {
				}
				break;
			}
			settingBanHangDTODiscount(banHangDTOSelect);
			$scope.dynamicPopoverBanHangDTODiscount.banHangDTO = banHangDTOSelect;
		};
		
		function settingBanHangDTODiscount(banHangDTO){
			updateBanHangDTODiscountByTab(banHangDTO);
			// tạm thời đóng lại
// banHangDTO.km = false;
// banHangDTO.chuongTrinhKhuyenMais = [];
// banHangDTO.chuongTrinhKhuyenMaiSelect = null;
		  	try {
				settingCookie($scope.tabs);
			} catch ( e) {
			}

	  	}
		
		function updateBanHangDTODiscountByTab(banHangDTO){
			var total = banHangDTO.total;
			var indexTab = findIndexTab();
			var tabUpdate = $scope.tabs[indexTab];
			
			tabUpdate.banHangDTO = banHangDTO;

			var discount = tabUpdate.banHangDTO.discount;
			var typeDiscount = tabUpdate.banHangDTO.typeDiscount;
			if (typeDiscount != null && $scope.PERCENT === typeDiscount) {
				discount = tabUpdate.banHangDTO.percentDiscount * total / 100;
			}
			var percenDiscount = tabUpdate.banHangDTO.percentDiscount;
			if (typeDiscount != null && $scope.VND === typeDiscount && total != 0) {
				percenDiscount = discount * 100 / total;
			}
			discount = roundCus(discount,0);
			tabUpdate.banHangDTO.discount = discount;
			tabUpdate.banHangDTO.percentDiscount = percenDiscount;
			var canTra = total - discount + tabUpdate.banHangDTO.otherPrice - tabUpdate.banHangDTO.tongTienChietKhauSP;
			tabUpdate.banHangDTO.canTra = canTra;
			var khachDuaNumber = banHangDTO.khachDua;
			if ($scope.tabIndexChild != 2) {
				var tienThua = khachDuaNumber - canTra;
				tabUpdate.banHangDTO.tienThua = tienThua;
			} else {
				var tienThua = canTra;
				tabUpdate.banHangDTO.tienThua = tienThua;
			}
			$scope.tabs[indexTab] = tabUpdate;
			// send cây bảng giá
			try {
				utilityLib.settingCayBangGiaCanTT(banHangDTO);
				utilityLib.settingCayBangGiaKhachTT(banHangDTO);
			} catch (e) {
			}
//			gửi sang màn hình phụ
			sendBroadcast(tabUpdate.banHangDTO);
		}
		
		$scope.changeTabChild = function(tabItem){
			var sttHD = 0;
			var hoaDon = convertViToEn($scope.nameTitleHoaDon);
			var tabs = $scope.tabs;
			for (var i = 0; i < tabs.length; i++) {
				var tab = tabs[i];
				var title = convertViToEn(tab.heading);
				if (title.includes(hoaDon)) {
					if (tab !== tabItem) {
						var arr = title.split(hoaDon);
						var index = Number(arr[1].trim());
						if (index > sttHD) {
							sttHD = index;
						}
					}
				}
			}
			// lấy list tab ĐH
			var datHang = convertViToEn($scope.nameTitleDatHang.trim());
			var sttDH = 0;
			for (var i = 0; i < tabs.length; i++) {
				var tab = tabs[i];
				var title = convertViToEn(tab.heading);
				if (title.includes(datHang)) {
					if (tab !== tabItem) {
						var arr = title.split(datHang);
						var index = Number(arr[1].trim());
						if (index > sttDH) {
							sttDH = index;
						}
					}
				}
			}

			switch (tabItem.tabIndexChild) {
			case 0:
				// hóa đơn
				sttHD += 1;
				tabItem.heading = $scope.nameTitleHoaDon + sttHD;
				break;
			case 1:
				// đặt hàng
				sttDH += 1;
				tabItem.heading = $scope.nameTitleDatHang + sttDH;
				// show dialog cảnh báo đã chuyển sang
				var msg = 'Bạn đã đổi sang trạng thái đặt hàng';
				utilityLib.dialogErrMsg(msg);
				break;
			}
			var index = tabs.indexOf(tabItem);
			tabs[index] = tabItem;
			$scope.tabs = tabs;
			// set cookie
			try {
				settingCookie(tabs);
			} catch (e) {
			}
		};
		$scope.openDialogCategoryInventory = function(){
			$('#dialogCategoryInventory').modal('show');
		};
		
		/* start đồng bộ */
		$scope.dongBoDanhMucJS = function() {
			clearTableProductLix();
			/*
			 * var myCookieValue = utilityLib.getCookie("branchId"); var
			 * dataBranch = JSON.parse(myCookieValue); var jsonObjectBranch =
			 * JSON.parse(dataBranch);
			 */
			var pageSize = 800;
			var pageIndex = 0;
// var totalRecord = jsonObjectBranch.msg;
// var branchId = jsonObjectBranch.title;
			var totalRecord = $scope.sanPhamTotal;
			var branchId = $scope.categoryInventorySelect.branchId;
			console.log('branchId:'+ branchId);
			console.log('totalRecord:'+ totalRecord);
			const promises = [];
			while (pageIndex <= totalRecord) {
				const promise = utilityDongBo.dongBoSanPham(pageSize,pageIndex,branchId);
				promises.push(promise);
				if (pageIndex + pageSize <= totalRecord) {
					pageIndex += pageSize;
				} else {
					if (pageIndex >= totalRecord) {
						pageIndex += pageSize;
					} else {
						pageIndex = pageIndex + (totalRecord - pageIndex);
					}
				}
			}
			Promise.all(promises)
			  .then(function() {
			    // All promises have resolved
				  dongBoCacDanhMucConLai(branchId);
			  })
			  .catch(function(error) {
			    // At least one promise was rejected
			    console.log('Loading error:', error);
			  });
		}
		var utilityDongBo = function() {
			return {
				dongBoSanPham:function (pageSize,pageIndex,branchId) {
					var deferred = $q.defer();
					$http.get('/kiot/api/data/danhMuc/sanPham',{
						params: {
						      pageSize: pageSize,
						      pageIndex: pageIndex,
						      branchId: branchId
						    },
						    headers: {
						        'Content-Type': contentType,
						        'Authorization': accessToken
						    }
					  }).then(function(response) {
				        // Handle the successful response
				        var data = response.data.data;
				        var linkI = $scope.linkResources + 'product/';
				        data.filter(function(option) {
						    try {
						    	var imageLink = linkI + option.path;
						    	option.path = imageLink;
						    	$scope.data.push(option);
							} catch (e) {
							}
						});
				        addProductLixs(data);
					    deferred.resolve(data); // Resolve the promise with the
				      })
				      .catch(function(error) {
				        // Handle any errors that occurred during the API call
				        deferred.reject(error); // Reject the promise with the
												// error
				        var errMsg = error.data;
				    	console.log('Error:' + errMsg);
				      });
					return deferred.promise;
				},
				dongBoCategoryInventory:function(){
					$http.get('/kiot/api/data/danhMuc/categoryInventory',{
						headers: {
					        'Content-Type': contentType,
					        'Authorization': accessToken,
					        'hdkl': hdkl
					    }
					  })
				      .then(function(response) {
				    	clearTableCategoryinventory();
				        // Handle the successful response
				        var data = response.data.data;
				        addCategoryinventory(data);
					    $scope.categoryInventories = data;
					    $scope.openDialogCategoryInventory();
				      })
				      .catch(function(error) {
				        // Handle any errors that occurred during the API call
				    	  var errMsg = error.data;
				    	  console.log('Error:' + errMsg);
				      });
				},
				sanPhamTotal:function(branchId){
					$http.get('/kiot/api/data/danhMuc/sanPhamTotal',{
						params: {
								branchId: branchId
						    },
						headers: {
					        'Content-Type': contentType,
					        'Authorization': accessToken
					    }
					  })
				      .then(function(response) {
				        var data = response.data.data;
				        $scope.sanPhamTotal = data;
				        $scope.dongBoDanhMucJS();
				      })
				      .catch(function(error) {
				        // Handle any errors that occurred during the API call
				    	var errMsg = error.data;
					    console.log('Error:' + errMsg);
				      });
				},
				dongBoAccount:function(){
					$http.get('/kiot/api/data/danhMuc/account',{
						headers: {
					        'Content-Type': contentType,
					        'Authorization': accessToken
					    }
					  })
				      .then(function(response) {
				    	clearTableAccount();
				        var data = response.data.data;
				        addAccount(data);
					    $scope.accountDTOs = data;
				      })
				      .catch(function(error) {
				        // Handle any errors that occurred during the API call
				    	  var errMsg = error.data;
						    console.log('Error:' + errMsg);
				      });
				},
				dongBoPriceBook:function(date,branchId){
					var deferred = $q.defer();
					$http.get('/kiot/api/data/danhMuc/priceBook',{
						params: {
							  date: date,
							  branchId: branchId
						    },
						    headers: {
						        'Content-Type': contentType,
						        'Authorization': accessToken
						    }
					})
				      .then(function(response) {
				    	clearTablePriceBook();
				        var data = response.data.data;
				        addPriceBook(data);
					    $scope.priceBooks = data;
					    	
					    deferred.resolve(data); // Resolve the promise with the
				      })
				      .catch(function(error) {
				    	  // Handle any errors that occurred during the API
							// call
					        deferred.reject(error); // Reject the promise with
													// the
													// error
				    	  var errMsg = error.data;
						    console.log('Error:' + errMsg);
				      });
					return deferred.promise;
				},
				priceBookDetailTotal:function(date,branchId){
					$http.get('/kiot/api/data/danhMuc/priceBookDetailTotal',{
						params: {
							  date: date,
							  branchId: branchId
						    }
						    ,
						    headers: {
						        'Content-Type': contentType,
						        'Authorization': accessToken
						    }
					})
				      .then(function(response) {
				    	 clearTablePriceBookDetail();
				    	 var data = response.data.data;
					     var totalRecord = data;
					     var pageSize = 2000;
					     var pageIndex = 0;
					     var urlResources = utilityLib.findKiotResource();
					     dangerToast('Hệ thống đang tiếp tục tải bảng giá (trong 30s tiếp theo). Đây không phải lỗi');
//						 while (pageIndex <= totalRecord) {
//								utilityDongBo.dongBoPriceBookDetail(pageSize,pageIndex,date,branchId,urlResources);
//								if (pageIndex + pageSize <= totalRecord) {
//									pageIndex += pageSize;
//								} else {
//									if (pageIndex >= totalRecord) {
//										pageIndex += pageSize;
//									} else {
//										pageIndex = pageIndex + (totalRecord - pageIndex);
//									}
//								}
//							}
					     	
					        function processPage() {
					            if (pageIndex > totalRecord){ 
					            	infoToast('Đã hoàn thành tải bảng giá. Nếu có chọn bảng giá (khác Bảng giá chung) bạn vui lòng chọn lại');
					            	return;
					            }

					            utilityDongBo.dongBoPriceBookDetail(pageSize, pageIndex, date, branchId, urlResources);
					            
					            if (pageIndex + pageSize <= totalRecord) {
					                pageIndex += pageSize;
					            } else {
					                if (pageIndex >= totalRecord) {
					                    pageIndex += pageSize;
					                } else {
					                    pageIndex = pageIndex + (totalRecord - pageIndex);
					                }
					            }
					            
					         // Chờ 0.3 giây trước khi tiếp tục
					         // để ngăn tình trạng gọi liên tục vào server cùng thời điểm
					            setTimeout(processPage, 300);
					        }
					     // Gọi hàm lần đầu tiên
					        processPage(); 
					     
				      })
				      .catch(function(error) {
				        // Handle any errors that occurred during the API call
				    	  var errMsg = error.data;
						    console.log('Error:' + errMsg);
				      });
				},
				dongBoPriceBookDetail:function (pageSize,pageIndex,date,branchId,urlResources) {
//					$http.get('/kiot/api/data/danhMuc/priceBookDetails',{
//						params: {
//						      pageSize: pageSize,
//						      pageIndex: pageIndex,
//						      date:date,
//						      branchId: branchId
//						    },
//						    headers: {
//						        'Content-Type': contentType,
//						        'Authorization': accessToken
//						    }
//					  })
					$http.get(urlResources+'api/data/kiotMain/priceBookDetails',{
						params: {
						      pageSize: pageSize,
						      pageIndex: pageIndex,
						      date:date,
						      branchId: branchId
						    },
						    headers: {
						        'Content-Type': contentType,
						        'Authorization': accessTokenResources,
						        'Retailer': retailerId
						    }
					  })
					  .then(function(response) {
				        // Handle the successful response
				        var data = response.data.data;
				        data.filter(function(option) {
						       try {
						    	   priceBookDetailsSearch.push(option);
								} catch (e) {
								}
							});
				        
				        addPriceBookDetais(data);
					    console.log('onsuccess add pricebookdetail');
				      })
				      .catch(function(error) {
				        // Handle any errors that occurred during the API call
				    	  var errMsg = error.data;
						    console.log('Error:' + errMsg);
				      });
				}
				,dongBoCustomer:function(){
					$http.get('/kiot/api/data/danhMuc/customer',{
						headers: {
					        'Content-Type': contentType,
					        'Authorization': accessToken
					    }
					})
				      .then(function(response) {
				    	clearTableCustomer();
				        var data = response.data.data;
				        addCustomer(data);
					    $scope.customers = data;
				      })
				      .catch(function(error) {
				        // Handle any errors that occurred during the API call
				    	  var errMsg = error.data;
						    console.log('Error:' + errMsg);
				      });
				},
				dongBoLoaiThanhToan:function(){
					$http.get('/kiot/api/data/danhMuc/loaiThanhToan',{
						headers: {
					        'Content-Type': contentType,
					        'Authorization': accessToken
					    }
					})
				      .then(function(response) {
				    	clearLoaiThanhToan();
				        var data = response.data.data;
				        addLoaiThanhToan(data);
					    $scope.loaiThanhToans = data;
				      })
				      .catch(function(error) {
				        // Handle any errors that occurred during the API call
				    	  var errMsg = error.data;
						    console.log('Error:' + errMsg);
				      });
				},
				dongBoChuongTrinhKhuyenMaiDetail:function(branchId){
					$http.get('/kiot/api/data/danhMuc/chuongTrinhKhuyenMaiDetail',{
						params: {
							  branchId: branchId
						    },
						    headers: {
						        'Content-Type': contentType,
						        'Authorization': accessToken
						    }
					})
				      .then(function(response) {
				    	clearTableChuongTrinhKhuyenMaiDetail();
				        var data = response.data.data;
				        addChuongTrinhKhuyenMaiDetail(data);
					    $scope.chuongTrinhKhuyenMaiDetails = data;
				      })
				      .catch(function(error) {
				        // Handle any errors that occurred during the API call
				    	  var errMsg = error.data;
						    console.log('Error:' + errMsg);
				      });
				},
				thongTinDangNhap:function(){
					$http.get('/kiot/api/data/account/info',{
						headers: {
					        'Content-Type': contentType,
					        'Authorization': accessToken,
					        'hdkl':hdkl
					    }
					})
				      .then(function(response) {
				        var data = response.data.data;
				        userCheck = data;
				      })
				      .catch(function(error) {
				        // Handle any errors that occurred during the API call
				    	  var errMsg = error.data;
						    console.log('Error:' + errMsg);
				      });
				},
				timNhanVienTheoId:function(){
					var memberId = $scope.accountDTO.memberId;
					 $http.get('/kiot/api/data/danhMuc/member/id/'+memberId,{
							    headers: {
							        'Content-Type': contentType,
							        'Authorization': accessToken,
							        'hdkl':hdkl
							    }
						  }).then(function(response) {
					        // Handle the successful response
					        var data = response.data.data;
					        var soBanIn = data.soBanIn;
					        if (soBanIn === 0) {
					        	soBanIn = 1;
							}
					        $scope.thietLapIn = {
					   			 soBanIn:soBanIn
					   	 	}
					        $scope.accountDTO.soBanIn;
					        $scope.accountDTO.memberName = data.memberName;
					        $scope.banHangCongNo = data.banHangCongNo;
						    console.log('onsuccess tai soBanIn tu server');
					      })
					      .catch(function(error) {
					        // Handle any errors that occurred during the API
							// call
					    	  var errMsg = error.data;
							    console.log('Error:' + errMsg);
					});
				},
				sanPhamTotalFile:function(branchId){
					$http.get('/kiot/api/data/danhMuc/sanPhamTotal/branch/file/'+branchId,{
						headers: {
					        'Content-Type': contentType,
					        'Authorization': accessToken,
					        'hdkl':hdkl
					    }
					  })
				      .then(function(response) {
				        var data = response.data.data;
				        $scope.sanPhamTotal = data;
				        dongBoDanhMucByFile();
				      })
				      .catch(function(error) {
				        // Handle any errors that occurred during the API call
				    	var errMsg = error.data;
					    console.log('Error:' + errMsg);
					    utilityLib.dialogErrMsg(errMsg);
				      });
				},
				dongBoSanPhamFile:function (pageIndex,branchId) {
					var deferred = $q.defer();
					$http.get('/kiot/api/data/danhMuc/sanPham/file',{
						params: {
						      pageIndex: pageIndex,
						      branchId: branchId
						    },
						    headers: {
						        'Content-Type': contentType,
						        'Authorization': accessToken,
						        'hdkl':hdkl
						    }
					  }).then(function(response) {
				        // Handle the successful response
				        var data = response.data.data;
				        var linkI = $scope.linkResources + 'product/';
				        data.filter(function(option) {
						    try {
						    	var imageLink = linkI + option.path;
						    	option.path = imageLink;
						    	$scope.data.push(option);
							} catch (e) {
							}
						});
				        addProductLixs(data);
// console.log('onsuccess add products');
					    deferred.resolve(data); // Resolve the promise with the
				      })
				      .catch(function(error) {
				        // Handle any errors that occurred during the API call
				        deferred.reject(error); // Reject the promise with the
												// error
				        var errMsg = error.data;
				    	console.log('Error:' + errMsg);
				    	console.log('Error pageIndex:' + pageIndex);
				    	utilityLib.dialogErrMsg(errMsg);
				      });
					return deferred.promise;
				},
				dongBoDoiTuongKhachHang:function(){
					$http.get('/kiot/api/data/danhMuc/doiTuongKhachHang',{
						    headers: {
						        'Content-Type': contentType,
						        'Authorization': accessToken
						    }
					})
				      .then(function(response) {
				        var data = response.data.data;
				        $scope.doiTuongKhachHangs = data;
				      })
				      .catch(function(error) {
				        // Handle any errors that occurred during the API call
				    	  var errMsg = error.data;
						    console.log('Error:' + errMsg);
				      });
				},
				findCategoryInventoryByBranchId:function(branchId){
					$http.get('/kiot/api/data/danhMuc/categoryInventory/branchId/'+branchId,{
						    headers: {
						        'Content-Type': contentType,
						        'Authorization': accessToken,
						        'hdkl': hdkl
						    }
					})
				      .then(function(response) {
				        var data = response.data.data;
				        $scope.categoryInventorySelect.footerInvoice = data.footerInvoice;
				      })
				      .catch(function(error) {
				        // Handle any errors that occurred during the API call
				    	  var errMsg = error.data;
						  console.log('Error:' + errMsg);
				      });
				},
				dongBoMayTinhTien:function(branchId){
					$http.get('/kiot/api/data/danhMuc/mayTinhTiens',{
							params: {
						      branchId: branchId
						    },
						    headers: {
						        'Content-Type': contentType,
						        'Authorization': accessToken,
						        'hdkl':hdkl
						    }
					})
				      .then(function(response) {
				        var data = response.data.data;
				        $scope.mayTinhTiens = data;
				      })
				      .catch(function(error) {
				        // Handle any errors that occurred during the API call
				    	  var errMsg = error.data;
						  console.log('Error:' + errMsg);
				      });
				},
				timChuongTrinhKhuyenMaiDetailTheoId:function(id){
					var deferred = $q.defer();
					$http.get('/kiot/api/data/danhMuc/chuongTrinhKhuyenMaiDetail/id/'+id,{
						    headers: {
						        'Content-Type': contentType,
						        'Authorization': accessToken,
						        'hdkl':hdkl
						    }
					})
				      .then(function(response) {
				        var data = response.data.data;
				        deferred.resolve(data);
					    chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai = data;
				      })
				      .catch(function(error) {
				    	  deferred.reject(error);
				    	  // Handle any errors that occurred during the API
							// call
				    	  var errMsg = error.data;
//				    	  dangerToast('Reconnecting.');
						  console.log('Error:' + errMsg);
				      });
					return deferred.promise;
				},
				dongBoThongTinTaoHoaDonDienTu:function(branchId){
					$http.get('/kiot/api/data/danhMuc/thongTinTaoHoaDonDienTu',{
						params: {
						      branchId: branchId
						},
					    headers: {
					        'Content-Type': contentType,
					        'Authorization': accessToken,
					        'hdkl':hdkl
					    }
				})
			      .then(function(response) {
			        var data = response.data;
			        $scope.linkTraCuuHoaDonDienTu = data.linkTraCuuHoaDonDienTu;
			      })
			      .catch(function(error) {
			        // Handle any errors that occurred during the API call
			    	  var errMsg = error.data;
					  console.log('Error:' + errMsg);
			      });
					
				},
				timCaiDatHD:function(branchId){
					var deferred = $q.defer();
					$http.get('/kiot/api/data/danhMuc/caiDatHD',{
							params: {
							      branchId: branchId
							},
						    headers: {
						        'Content-Type': contentType,
						        'Authorization': accessToken,
						        'hdkl':hdkl
						    },
						timeout: 800 // Timeout sau 0.8 giây
					})
				      .then(function(response) {
				        var data = response.data;
				        deferred.resolve(data);
				        tuDongChuyenHoaDon = data.tuDongChuyenHoaDon;
				      })
				      .catch(function(error) {
				    	  deferred.reject(error);
				    	  // Handle any errors that occurred during the API
							// call
				    	  var errMsg = error.data;
//				    	  dangerToast('Reconnecting.');
						  console.log('Error:' + errMsg);
				      });
					return deferred.promise;
				}
			};
		}();
		
		/* tải chi nhánh */
		angular.element(document).ready(function() {
			$timeout(function() {
				// đăng nhập hệ thống
				accessToken = utilityLib.findToken();
				accessTokenResources = 'Bearer ' + utilityLib.findTokenResources();
				var accountDTOCheck = utilityLib.findAccount();
				if(accessToken === undefined || accessToken === null || accountDTOCheck == undefined || accountDTOCheck == null){
					var msg = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!';
					utilityLib.dialogErrMsg(msg);
					return;
				}
				hdkl = utilityLib.findSecurityCode();
				accessToken = 'Bearer ' + accessToken;
				$http.get('/kiot/api/data/account/info',{
					headers: {
				        'Content-Type': contentType,
				        'Authorization': accessToken,
				        'hdkl':hdkl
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
					
					try {
						utilityDongBo.dongBoCategoryInventory();
					} catch (e) {
						console.error('Error:', e.message);
					}
					try {
						utilityDongBo.dongBoLoaiThanhToan();
					} catch (e) {
						console.error('Error:', e.message);
					}
					try {
						$scope.accountDTO = utilityLib.findAccount();
						clearTableAccount();
						utilityDongBo.timNhanVienTheoId();
// utilityDongBo.dongBoAccount();
					} catch (e) {
						console.error('Error:', e.message);
					}
					try {
						getBanHangTemps()
					    .then((data) => {
					    	$scope.banHangTemps = JSON.parse(data);
					    })
					    .catch((error) => {
					      console.error(error);
					      // Handle error case
					    });
					} catch (e) {
					}
					findThietLapIn();
					findBanHangCongNo();
					try{
						var urlResourceCook = utilityLib.findKiotResource();
						var urlResourceCookMain = utilityLib.findKiotResourceMain();
						if(urlResourceCookMain !== undefined && urlResourceCookMain !== null && urlResourceCookMain !== ''){
							urlResourceCook = urlResourceCookMain;
						}
						if(urlResourceCook !== undefined && urlResourceCook !== null && urlResourceCook !== ''){
							$scope.linkResources = urlResourceCook+'resources/kiot/';
						}
					}catch(e){
					}
					
			      })
			      .catch(function(error) {
			        // Handle any errors that occurred during the API call
			    	  var errMsg = error.data.msg;
			    	  console.log('Error:' + errMsg);
			    	  utilityLib.dialogErrMsg(errMsg);
			    	  return;
			    });
			}, 300);
		 });
		
		/*
		 * angular.element(document).on('click', function(event) { if
		 * (!event.target.closest('.popover')) { $scope.$apply(function() {
		 * $scope.closePopover(); }); } });
		 */
		
		$scope.closeDialogCategoryInventory=function(){
		      $("#dialogCategoryInventory").modal("hide");
		}
		
		/* end đồng bộ */
		$scope.mouseupCus = function(){
		}
		$scope.changeQuantityDetail = function(banHangDetailDTO){
			var quantity = banHangDetailDTO.quantity;
			if(quantity < 0){
				banHangDetailDTO.quantity = 0;
				quantity = banHangDetailDTO.quantity;
				dangerToast('Số lượng bán không được phép < 0');
//				return;
			}
			// trả hàng
			if ($scope.tabIndexChild == 2) {
				if (quantity > banHangDetailDTO.quantityDHTraHang) {
					quantity = banHangDetailDTO.quantityDHTraHang;
				}
			}
			var productDTO6 = banHangDetailDTO.productCokieDTO;
			checkTonKhoErr(quantity, productDTO6);
			banHangDetailDTO.quantity = quantity;
			banHangDetailDTO.total = roundCus(quantity * banHangDetailDTO.price, 0);
			settingBanHangDetailDTOByDetail(banHangDetailDTO);
		}
		
		 $scope.openDialogHuongDan = function() {
		      $('#dialogHuongDan').modal('show'); // Show the modal dialog
		  };
		  $scope.closeDialogHuongDan=function(){
		      $("#dialogHuongDan").modal("hide");
		  }
		  
		  $scope.deleteBanHangDetailDTO = function(item){
			  var indexTab = findIndexTab();
			  var tabUpdate = $scope.tabs[indexTab];
			  var banHangDTO = tabUpdate.banHangDTO;
			  var banHangDetailDTOs = banHangDTO.banHangDetailDTOs;
			  var index = banHangDetailDTOs.indexOf(item);
			  if (index > -1) {
			    banHangDetailDTOs.splice(index, 1);
			  }
			  try {
				  var banHangDetailDTOMain = null;
				  var categoryIdMuaAlls = item.categoryIdMuaAlls;
				  for (var i = 0; i < banHangDetailDTOs.length; i++) {
					var product = banHangDetailDTOs[i].productCokieDTO;
					var categoryId = product.categoryId;
					var index = categoryIdMuaAlls.indexOf(categoryId);
					if (index !== -1) {
						banHangDetailDTOMain = banHangDetailDTOs[i];
						break;
					}
				  }
				  settingChuongTrinhKhuyenMais(banHangDetailDTOs, banHangDetailDTOMain);
			  } catch (e) {
			  }
			  banHangDTO.banHangDetailDTOs = banHangDetailDTOs;
			  tabUpdate.banHangDTO = banHangDTO;
			  settingBanHangDetailDTO(banHangDTO);
			  $scope.tabs[indexTab] = tabUpdate;
			  try {
					settingCookie($scope.tabs);
			  } catch ( e) {
			  }
		  }
		  $scope.customersFilterItem = function(query){
			  $scope.customersFilter = [];
			  var customerArrayMain = [];
			  if (query) {
				  var searchText = query.toLowerCase();
				  var customerSearch = searchText;
				  var normalizedKeyWord = customerSearch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
				  var pattern = "(.*)";
			      var searchTextArr = normalizedKeyWord.split(" ");
			      for (var i = 0; i < searchTextArr.length; i++) {
			       	pattern += searchTextArr[i] + "(.*)";
			      }
			      pattern = new RegExp(pattern.toLowerCase(), "g");
			      var customerArray = $scope.customers;
				  $scope.customersFilter = customerArray.filter(function(option) {
				       try {
				    	   var normalizedTen = convertViToEn(option.name).toLowerCase();
					       if (option.code.toLowerCase().match(pattern) 
					    		   || normalizedTen.match(pattern) || option.phone.toLowerCase().match(pattern)) {
					    	   customerArrayMain.push(option);
					    	   return true;
					       }
						} catch (e) {
						}
					});
			  }
			  return customerArrayMain;
		  }
		  var checkProductArrayMainLength = 0;
		  $scope.productLixsFilterItem = function(query,event) {
		  $scope.productLixsFilter = [];
				if($scope.checkEnter){
					return;
				}
		  		var productArrayMain = [];
			    if (query) {
			    var searchText = query.toLowerCase();
			    var productSearch = searchText;
			    if ($scope.canDienTu) {
			    	var length = searchText.length;
			    	try {
						var maVach = searchText.substring(0, length - 6);
						productSearch = maVach;
					} catch (e) {

					}
			    }
			    var normalizedKeyWord = productSearch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
			    var pattern = "(.*)";
		        var searchTextArr = normalizedKeyWord.split(" ");
		        for (var i = 0; i < searchTextArr.length; i++) {
		        	pattern += searchTextArr[i] + "(.*)";
		        }
		        pattern = new RegExp(pattern.toLowerCase(), "g");
			    var productArray = $scope.data;
			    $scope.productLixsFilter = productArray.filter(function(option) {
			       try {
			    	   var normalizedTenHang = option.tenhang;
				       try {
				    	   normalizedTenHang = convertViToEn(option.tenhang).toLowerCase();
						} catch (e) {
						}
						var barCodes = option.barCodes;
						if(barCodes !== undefined && barCodes !== null){
					        if (barCodes.toLowerCase().match(pattern)) {
					        	option.barcodeCurrent = productSearch;
					            productArrayMain.push(option);
					            return true;
					        }
						}
				       if (option.codekiot.toLowerCase().match(pattern) || normalizedTenHang.match(pattern)) {
				    	   option.barcodeCurrent = null;
				    	   productArrayMain.push(option);
				    	   return true;
				       }
					} catch (e) {
					}
				});
			    }
			    
			    
			    try {
			    	checkProductArrayMainLength = productArrayMain.length;
				} catch (e) {
				}
			    return productArrayMain;
		  	};
		  	$scope.onItemSelectedProduct = function(item) {
		  	  // Handle the selected item
// $scope.selectedItemsProduct.push(item);
			  	banHangDetailDTOAdd(item);
		  	};
		  	 $scope.addTab = function() {
		  		$scope.tabs.sort(function(a, b) {
		  		  return a.stt - b.stt;
		  		});
		  		var tabLength = $scope.tabs.length;
		  		var stt = 1;
		  		var sttHD = 0;
		  		var titleHoaDon = $scope.nameTitleHoaDon;
		  		if(tabLength != 0){
		  			stt = $scope.tabs[tabLength - 1].stt + 1;
					var hoaDonStr = convertViToEn(titleHoaDon);
					for (var i = 0; i < tabLength; i++) {
						var tab = $scope.tabs[i];
						var title = convertViToEn(tab.heading);
						if (title.includes(hoaDonStr)) {
							var arr = title.split(hoaDonStr);
							var index = Number(arr[1]);
							if (index > sttHD) {
								sttHD = index;
							}
						}
					}
		  		}
		  		sttHD += 1;
		  		// remove active
		  		for (var i = 0; i < tabLength; i++) {
					$scope.tabs[i].active = false;
				}
			  	var newTab = {
			  	     heading: titleHoaDon + sttHD,
			  	     active: true,
			  	     banHangDTO: settingBanHangDTO(),
			  	     stt:stt,
			  	     tabIndexChild:0
			  	  };
			  	// add tab vô dữ liệu tạm
			  	 $scope.tabs.push(newTab);
			  	  try {
					settingCookie($scope.tabs);
				  } catch ( e) {
				  }
				  clickBtnUpdateView();
		  	};
		  	$scope.onTabSelectBanHang = function() {
		  		var indexTab = findIndexTab();
		  		var tabUpdate = $scope.tabs;
		  		for (var i = 0; i < tabUpdate.length; i++) {
					if(i !== indexTab){
						$scope.tabs[i].active = false;
					}else{
						$scope.tabs[i].active = true;
					}
				}
		  	    console.log('Tab changed. Selected index:', indexTab);
		  	    // Perform any actions or logic based on the selected tab index
		  	  };
		  	 $scope.closeDialogDeleteTab = function(){
		  		$('#dialogDeleteTab').modal('hide');
		  	 }
		  	 $scope.tabBanHangRemove = null;
		  	 $scope.actionRemoveTabBanHang = function(tab){
		  		$scope.tabBanHangRemove = tab;
		  		var banHangDetailDTO = tab.banHangDTO.banHangDetailDTOs;
		  		if(banHangDetailDTO !== undefined && banHangDetailDTO !== null && banHangDetailDTO.length > 0){
		  			$('#dialogDeleteTab').modal('show');
		  		}else{
		  			$scope.removeTabBanHang('');
		  		}
		  	 };
		  	 $scope.removeTabBanHang = function(type){
		  		var tab = $scope.tabBanHangRemove;
		  		var tabUpdate = $scope.tabs;
		  		
		  		var index = 0;
		  		for (var i = 0; i < tabUpdate.length; i++) {
					if (tabUpdate[i].stt === tab.stt) {
						index = i;
						break;
					}
				}
				  if (index > -1) {
					  tabUpdate.splice(index, 1);
				  }
				  try {
						settingCookie(tabUpdate);
				  } catch ( e) {
				  }
//					gửi sang màn hình phụ
					sendBroadcast(tabUpdate.banHangDTO);
// try {
// getTabs().then((data) => {
// if(data !== undefined){
// $scope.tabs = JSON.parse(data);
// // for (var i = 0; i < $scope.tabs.length; i++) {
// // if(i===index){
// // $scope.tabs[i].active = true;
// // }
// // }
// }
// angular.forEach($scope.tabs, function(tab, index) {
// tab.index = index;
// });
// $scope.tabs[0].active=true;
// $scope.activeTab = $scope.tabs[0].stt;
//								
// });
// } catch (e) {
// }
// clickBtnUpdateView();
				  if(type === 'close'){
					  $('#dialogDeleteTab').modal('hide');
				  }
		  	 };
		  	$scope.handleKeyUpEnter = function(event) {
		  	   /* envent tạm để update view */
		  		$scope.checkEnter = false;
		  		if (event.keyCode === 13) {
		  			 event.preventDefault();
		  			 $scope.checkEnter = true;
		  	    }
		  	};
		  	$scope.selectSanPhamCungLoai = function(banHangDetailDTO){
		  		var productTrenHoaDon = banHangDetailDTO.productCokieDTO;
		  		// sản phẩm cùng loại được chọn
				var productDTO6DetailCungLoaiDuocChon = productTrenHoaDon.productDTO6Detail;
				// set sản phẩm cùng loại được chọn vào sản phẩm hiển thị
				var id = productDTO6DetailCungLoaiDuocChon.productID;
				var productDTO6DetailsSanPhamCungLoai = productTrenHoaDon.productDTO6DetailsCungLoai;
				var productDTO6 = null;
				getProductLixById(id).then((data) => {
					if(data !== undefined){
						productDTO6 = JSON.parse(data);
						
						// kiểm tra xem trong list bán hàng đã có sp này chưa
						var index = findIndexTab();
				  		var tabUpdate = $scope.tabs[index];
					  	var banHangDTO = tabUpdate.banHangDTO;
					  	var banHangDetailDTOs = banHangDTO.banHangDetailDTOs;
					  	var checkHaveProductUnit = false;
					  	banHangDetailDTOs.filter(function(option) {
					  		if(productDTO6.codekiot === option.productCokieDTO.codekiot && banHangDetailDTO !== option){
					  			checkHaveProductUnit =  true;
							}
						});
						if(!checkHaveProductUnit){
							// kiểm tra có chọn bảng giá tìm chi tiết bảng giá
							var priceBookDTOSelectString = banHangDTO.pricebookDTO;
							var giaBan = productDTO6.giaban;
							var productCodekiot = productDTO6.codekiot;
							if (priceBookDTOSelectString !== undefined && priceBookDTOSelectString !== null && '' !== priceBookDTOSelectString) {
								var  priceBookDTOSelect = null;
			    				try {
			    					priceBookDTOSelect = JSON.parse(priceBookDTOSelectString);
								} catch (e) {
									priceBookDTOSelect = priceBookDTOSelectString;
								}
			    				var priceBookID = priceBookDTOSelect.id;
			    				// tìm priceBookdetail
			    				priceBookDetailsSearch.filter(function(option) {
		    					try {
			    					if (option.pricebook_id === priceBookID && productCodekiot === option.productCode) {
			    							giaBan = option.price;
			    						}
		    						} catch (e) {
		    						}
		    					});
			    			}
							
							var productDTO6CaiDatLai = {
									id:productDTO6.id,
									tenhang:productDTO6.tenhang,
									mahang:productDTO6.mahang,
									giaban:productDTO6.giaban,
									codekiot:productCodekiot,
									unit:productDTO6.unit,
									path:productDTO6.path,
									sanPham_id:productDTO6.sanPham_id,
									productDTO6DetailsCungLoai:productDTO6DetailsSanPhamCungLoai,
									productDTO6Detail:productDTO6DetailCungLoaiDuocChon,
									quantity:productDTO6.quantity
							};
							var price = giaBan;
							banHangDetailDTO.price = price;
							banHangDetailDTO.unitPrice = price;
							banHangDetailDTO.total = banHangDetailDTO.quantity * price;
							banHangDetailDTO.discount = 0;
							banHangDetailDTO.percentDiscount = 0;
							banHangDetailDTO.productCokieDTO = productDTO6CaiDatLai;
							var indexTab = findIndexTab();
							var banHangDTO = $scope.tabs[indexTab].banHangDTO;
							var banHangDetailDTOs = banHangDTO.banHangDetailDTOs;
							
							// cài đặt lại chương trình khuyến mãi khi chọn sản
							// phẩm cùng loại
							settingChuongTrinhKhuyenMais(banHangDetailDTOs,banHangDetailDTO);
							
							for (var i = 0; i < banHangDetailDTOs.length; i++) {
								if(banHangDetailDTO.stt === banHangDetailDTOs[i].stt){
									banHangDetailDTOs[i] = banHangDetailDTO;
									break;
								}
							}
							banHangDTO.banHangDetailDTOs = banHangDetailDTOs;
							settingBanHangDetailDTO(banHangDTO);
						}else{
							var msg = productDTO6.codekiot + ' - ' + productDTO6.tenhang +' (' + productDTO6.unit+') đã được thêm vào đơn hàng. Vui lòng kiểm tra lại!';
							utilityLib.dialogErrMsg(msg);
							productDTO6DetailsSanPhamCungLoai.filter(function(option) {
						  		if(banHangDetailDTO.productCokieDTO.id === option.productID){
						  			banHangDetailDTO.productCokieDTO.productDTO6Detail = option;
								}
							});
						}
						clickBtnUpdateView();
					}else {
						var msg = 'Không tìm thấy sản phẩm cùng loại của ' + productTrenHoaDon.codekiot + ' trong hệ thống.';
						utilityLib.dialogErrMsg(msg);
						
					}
			    });
		  	}
		  	$scope.selectAccount = function(tab){
		  		
		  		clickBtnUpdateView();
		  	}
            $scope.selectPriceBook = function(){
            	try {
            		var indexTab = findIndexTab();
            		var tab = $scope.tabs[indexTab];
            		var banHangDTO = tab.banHangDTO;
                	var banHangDetails = banHangDTO.banHangDetailDTOs;
                	var priceBookDTOSelectString = banHangDTO.pricebookDTO;
                	if (priceBookDTOSelectString === undefined || priceBookDTOSelectString == null || '' == priceBookDTOSelectString) {
                		if (banHangDetails !== undefined && banHangDetails !== null) {
                			for (var i = 0; i < banHangDetails.length; i++) {
                    			banHangDetails[i] = settingPriceByUnitPrice(banHangDetails[i].productCokieDTO.giaban,
                    					banHangDetails[i]);
        					}
                		}
                		// xóa bảng giá lưu tạm trên client
                		priceBookLastChoose = null;
    				}else{
    					var priceBookDTOSelect = null;
    					try {
    						priceBookDTOSelect = JSON.parse(priceBookDTOSelectString);
						} catch (e) {
							priceBookDTOSelect = priceBookDTOSelectString;
						}
    					var priceBookID = priceBookDTOSelect.id;
    					// tìm priceBookdetail
    					if (banHangDetails !== undefined && banHangDetails !== null) {
    						for (var i = 0; i < banHangDetails.length; i++) {
        						var productCokieDTO = banHangDetails[i].productCokieDTO;
        						var codekiot = productCokieDTO.codekiot;
        						var productPriceByPb = productCokieDTO.giaban;
        						priceBookDetailsSearch.filter(function(option) {
        							try {
        								   if (option.pricebook_id === priceBookID && codekiot === option.productCode) {
        									   productPriceByPb = option.price;
        								   }
        								} catch (e) {
        								}
        							});
        						 banHangDetails[i] = settingPriceByUnitPrice(productPriceByPb,
    		            					banHangDetails[i]);
        					}
    					}
    					// lưu bảng giá lưu tạm trên client
    					settingPriceBookLastChoose(priceBookDTOSelect);
    				}
                	settingBanHangDetailDTO(banHangDTO);
				} catch (e) {
				}
		  		clickBtnUpdateView();
		  		try {
					settingCookie($scope.tabs);
				} catch ( e) {
				}
		  	}
            
            function updateWithPriceBook(){
            	
            }
            
		  	$scope.onF10 = function() {
				// thanh toán
				if ($scope.canDienTu) {
					$scope.canDienTu = false;
					sucessToast('Tắt chế độ quét mã vạch cân điện tử!');
				} else {
					$scope.canDienTu = true;
					sucessToast('Quét mã vạch cân điện tử!');
				}
			}
		  	$scope.dynamicPopoverChuongTrinhKm = {
				    templateUrl: 'myPopoverTemplateChuongTrinhKm.html',
				    banHangKhuyenMaiDTO: null,
				    content:null
			};
		  	$scope.selectChuongTrinhKhuyenMai = function(banHangDetailDTO, banHangKhuyenMaiDTO){
				// item là bangHangDetailDTO
				var content = banHangKhuyenMaiDTO.chuongTrinhKhuyenMaiName;
				content = content + ': Khi mua ';
				var hangTangKhongNhanSoLuong = banHangKhuyenMaiDTO.hangTangKhongNhanSoLuong;
				var productDTO6 = banHangDetailDTO.productCokieDTO;
				var indexTab = findIndexTab();
				if (banHangDetailDTO.kmNhomHang) {
					var banHangDTO = $scope.tabs[indexTab].banHangDTO;
					var banHangDetailDTOs = banHangDTO.banHangDetailDTOs;
					var categoryIdMuaAlls = banHangDetailDTO.categoryIdMuaAlls;
					var quantityNhom = 0;
					for (var i = 0; i < banHangDetailDTOs.length; i++) {
						for (var j = 0; j < categoryIdMuaAlls.length; j++) {
							if(categoryIdMuaAlls[j] === banHangDetailDTOs[i].productCokieDTO.categoryId){
								quantityNhom += banHangDetailDTOs[i].quantity;
							}
						}
					}
					content = content + utilityLib.formatNumber(quantityNhom) + ' sản phẩm thuộc nhóm khuyến mãi ';
				}else {
					content = content + utilityLib.formatNumber(banHangDetailDTO.quantity) + ' ' 
					+ productDTO6.codekiot + ' - ' + productDTO6.tenhang + ' - (' + productDTO6.unit + ') ';
				}
				var banHangKhuyenMaiDetailDTOs = banHangKhuyenMaiDTO.banHangKhuyenMaiDetailDTOs;
				for (var i = 0; i < banHangKhuyenMaiDetailDTOs.length; i++) {
					var banHangKhuyenMaiDetailDTO = banHangKhuyenMaiDetailDTOs[i];
					var productDTO62KM = banHangKhuyenMaiDetailDTO.productCokieDTO;
					var productCodekiotTang = productDTO62KM.codekiot;
					var quantity = banHangKhuyenMaiDetailDTO.quantity;
					var typeTang = " tặng ";
					var typeDiscount = banHangKhuyenMaiDetailDTO.typeDiscount;
					if (typeDiscount != null) {
						typeTang = " giảm ";
						switch (typeDiscount) {
						case $scope.PERCENT:
							var phanTram = banHangKhuyenMaiDetailDTO.percentDiscount;
							if (!hangTangKhongNhanSoLuong) {
								phanTram = phanTram * quantity;
							}
							typeTang += utilityLib.formatNumber(phanTram) + " %";
							break;

						case $scope.VND:
							var vnd = banHangKhuyenMaiDetailDTO.discount;
							if (!hangTangKhongNhanSoLuong) {
								vnd = vnd * quantity;
							}
							typeTang += utilityLib.formatNumber(vnd) + " đ";
							break;
						}
						typeTang = typeTang + ". Số lượng ";
					}
					content = content + typeTang + utilityLib.formatNumber(quantity) + ' ' + productCodekiotTang + ' - ' 
					+ productDTO62KM.tenhang + ' - (' + productDTO62KM.unit + ") ";
				}
				$scope.dynamicPopoverChuongTrinhKm.banHangKhuyenMaiDTO = banHangKhuyenMaiDTO;
				$scope.dynamicPopoverChuongTrinhKm.content = content;
			};
			$scope.dynamicPopoverBanHangDetail = {
				    templateUrl: 'myPopoverTemplateBanHangDetailPrice.html',
				    banHangDetailDTO:null
			};
			$scope.selectBanHangDetailDTO = function(item){
				/*
				 * var tabUpdate = $scope.tabs[$scope.activeTab]; var banHangDTO =
				 * tabUpdate.banHangDTO; var banHangDetailDTOs =
				 * banHangDTO.banHangDetailDTOs; for (var i = 0; i <
				 * banHangDetailDTOs.length; i++) { if(item.stt !==
				 * banHangDetailDTOs[i].stt){
				 * banHangDetailDTOs[i].isOpen[banHangDetailDTOs[i].stt] =
				 * false; } }
				 */
				if(item.typeDiscount === undefined || item.typeDiscount === null || item.typeDiscount === ''){
					item.typeDiscount = $scope.VND;
				}
				$scope.dynamicPopoverBanHangDetail.banHangDetailDTO = item;
			};
			$scope.changeUnitPrice = function(){
				var banHangDetailDTOSelect = $scope.dynamicPopoverBanHangDetail.banHangDetailDTO;
				banHangDetailDTOSelect.discount = 0;
				banHangDetailDTOSelect.percentDiscount = 0;
				banHangDetailDTOSelect.price = banHangDetailDTOSelect.unitPrice;
				banHangDetailDTOSelect.total = banHangDetailDTOSelect.quantity * banHangDetailDTOSelect.price;
				settingBanHangDetailDTOByDetail(banHangDetailDTOSelect);
			};
			$scope.calculatorPercentDiscount = function(){
				var banHangDetailDTOSelect = $scope.dynamicPopoverBanHangDetail.banHangDetailDTO;
				var donGian = banHangDetailDTOSelect.unitPrice;
				try {
					var percentDiscount = banHangDetailDTOSelect.discount * 100 / donGian;
					banHangDetailDTOSelect.percentDiscount = percentDiscount;
					banHangDetailDTOSelect.price = donGian - banHangDetailDTOSelect.discount;
				} catch (e) {
				}
				banHangDetailDTOSelect.total = banHangDetailDTOSelect.quantity * banHangDetailDTOSelect.price;
	// settingCayBangGia(quantity1, price1,
	// banHangDetailDTOSelect.getProductCokieDTO());
				settingBanHangDetailDTOByDetail(banHangDetailDTOSelect);
			};
			$scope.calculatorDiscount = function(){
				var banHangDetailDTOSelect = $scope.dynamicPopoverBanHangDetail.banHangDetailDTO;
				var donGian = banHangDetailDTOSelect.unitPrice;
				var discount = banHangDetailDTOSelect.percentDiscount * donGian / 100;
				banHangDetailDTOSelect.discount = discount;
				banHangDetailDTOSelect.price = donGian - discount;
				banHangDetailDTOSelect.total = banHangDetailDTOSelect.quantity * banHangDetailDTOSelect.price;
	// settingCayBangGia(quantity1, price1,
	// banHangDetailDTOSelect.getProductCokieDTO());
				settingBanHangDetailDTOByDetail(banHangDetailDTOSelect);
			};
			$scope.changePrice = function(){
				var banHangDetailDTOSelect = $scope.dynamicPopoverBanHangDetail.banHangDetailDTO;
				var discount = 0;
				var percentDiscount = 0;
				if (banHangDetailDTOSelect.price < banHangDetailDTOSelect.unitPrice) {
					discount = banHangDetailDTOSelect.unitPrice - banHangDetailDTOSelect.price;
				}
				if (discount > 0 && banHangDetailDTOSelect.unitPrice > 0) {
					percentDiscount = discount * 100 / banHangDetailDTOSelect.unitPrice;
				}
				banHangDetailDTOSelect.discount = discount;
				banHangDetailDTOSelect.percentDiscount = percentDiscount;
				banHangDetailDTOSelect.total = banHangDetailDTOSelect.quantity * banHangDetailDTOSelect.price;
				settingBanHangDetailDTOByDetail(banHangDetailDTOSelect);
			}
		  	
		  	function sucessToast(message){
		  		toast.create(message);
		  	}
		  	function infoToast(message){
		  		toast.create({
					  timeout: 5 * 1000,
					  message: message,
					  className: 'alert-info',
					  dismissible: true
				});
		  	}
		  	function dangerToast(message){
		  		toast.create({
					  timeout: 5 * 1000,
					  message: message,
					  className: 'alert-danger',
					  dismissible: true
				});
		  	}
		  	function warningToast(message){
		  		toast.create({
					  timeout: 5 * 1000,
					  message: message,
					  className: 'alert-warning',
					  dismissible: true
				});
		  	}
		  	function clickBtnUpdateView(){
		  	// Click the button programmatically
				const button = document.getElementById('btnUpdateView');
			    button.click();
		  	}
		  	function checkTonKhoErr(quantity, productDTO6){
		  		var id = productDTO6.id;
		  		// tìm trong danh sách tồn kho
		  		
		  		$scope.data.filter(function(productDTO6Check) {
				       try {
				    	   if(productDTO6Check.id === id){
				    		   var quantityDB = productDTO6Check.quantity;
								/*
								 * if (quantityCheck != 0) { // load danh sách
								 * tồn kho try { var arrInven =
								 * JSON.parse(productDTO6Check.inventoriesJson);
								 * var categoryInventoryBranchID =
								 * $scope.categoryInventorySelect.branchId; if
								 * (arrInven != null) { for (var i = 0; i <
								 * arrInven.length; i++) { var inventoryDTO =
								 * arrInven[i]; if (inventoryDTO.branchId ==
								 * categoryInventoryBranchID) { quantityDB =
								 * inventoryDTO.onHand; break; } } } } catch (e) { } }
								 */
								var checkTonKhoErrTemp = false;
								if (quantity > quantityDB) {
									checkTonKhoErrTemp = true;
								}
								if (checkTonKhoErrTemp) {
									productDTO6.quantity = quantityDB;
								}
				    	   }
						} catch (e) {
						}
					});
		  		
		  	}
		  	
		  	function findBanHangDTO() {
// var banHangDTO = {
// date: new Date(),
// code:null,
// accountDTO: $scope.accountDTO,
// customerDTO: null,
// categoryInventory : $scope.categoryInventorySelect,
// totalQuantity : 0,
// total : 0,
// discount : 0,
// percentDiscount : 0,
// otherPrice : 0,
// thuKhacCodes : null,
// danhSachThuKhacDTOs: null,
// canTra : 0,
// khachDua : 0,
// danhSachLoaiThanhToanDTOs :null,
// loaiThanhToanNames:null,
// loaiThanhToanCodes:null,
// tienThua:0,
// typeDiscount:null,
// totalDiscount:0,
// note:null,
// banHangDetailDTOs:null,
// banHangDetailDTOs:[{
// id : 0,
// productCokieDTO: {
// id:0,
// codekiot:null,
// codeKiotShow:null,
// idkiot:0,
// tenhang:null,
// giaban:0,
// unit:null,
// path:null,
// categoryId:0,
// sanPham_id:null,
// productDTO6DetailsCungLoai:[],
// productDTO6Detail:null
// },
// quantity:0,
// unitPrice:0,
// discount:0,
// percentDiscount:0,
// price:0,
// total:0,
// typeDiscount:null,
// quantityDHTraHang:0,
// stt:0,
// km:false,
// kmNhomHang:false,
// categoryIdMuaAlls:[],
// productCodekiotStrMuaMain:null
// }],
// linkLogo:null,
// chuongTrinhKhuyenMaiId:null,
// chuongTrinhKhuyenMaiName:null,
// totalQuantityGoc:0,
// totalGoc:0,
// phiTraHang:0,
// pricebookDTO: null
// }
		  		return banHangDTO;
		  	 }
		  	function roundCus(num,decimalPlaces){
		  		var rounded = Number(num.toFixed(decimalPlaces));
		  		return rounded;
		  	}
		  	function settingCookie(tabs){
		  		// lưu ra bản tạm
		  		clearTab();
		  		addManyTab(tabs);
		  		
		  	}
		  	function newCustomerDTO(){
		  		var newCustomerDTO = {
		  				id:id,
		  				code:null,
		  				name:null,
		  				phone:null,
		  				birthDay:null,
		  				customerGroupName:null,
		  				taxCode:null,
		  				email:null,
		  				facebook:null,
		  				memberNameCreate:null,
		  				createdDate:null
		  		}
		  		return newCustomerDTO;
		  	}
		  	function settingBanHangDTO(){
		  		var danhSachLoaiThanhToanDTOs = findDanhSachLoaiThanhToanDTO(THANH_TOAN_TIEN_MAT);
		  		var banHangDTO = new BanHangDTO(0,0,new Date(),null,$scope.accountDTO,null,
		  		        $scope.categoryInventorySelect,0,0,0,0,0,null,[],0,0,
		  		        danhSachLoaiThanhToanDTOs,
		  		        findLoaiThanhToanNames(danhSachLoaiThanhToanDTOs),
		  		        findLoaiThanhToanCodes(danhSachLoaiThanhToanDTOs),
		  		        0,"vnd",0,null,null,null,null,0,0,0,
		  		        priceBookLastChoose,null
		  		    );
				return banHangDTO;
		  	}
		  	function settingDiscountByChuongTrinhKM(banHangDTO){
		  		var customerDTO = banHangDTO.customerDTO;
				var discount = 0;
				var percentDiscount = 0;
					try {
						if (customerDTO !== undefined && customerDTO !== null && customerDTO !== '') {
							customerDTO = JSON.parse(customerDTO);
						}else{
							customerDTO = null;
						}
					} catch (e) {
					}
				
		  		return banHangDTO;
		  	}
		  	async function updateBanHangDTOByTab(banHangDTO){
		  		try {
		  			await utilityDongBo.timCaiDatHD($scope.categoryInventorySelect.branchId);
			  		console.log("tdc " + tuDongChuyenHoaDon);
		  		}catch (e) {
		  			console.error("error tdc " + e);
				}
// var total = 0;
// var totalQuantity = 0;
				var banHangDetailDTOs = banHangDTO.banHangDetailDTOs;
				
				var resultTinhToanTienBill = tinhToanTienBill(banHangDetailDTOs);
				// tổng tiền của tất cả các sản phẩm
				var total = resultTinhToanTienBill.total;
				// tổng số lượng chi tiết của tất cả các sản phẩm
				var totalQuantity = resultTinhToanTienBill.totalQuantity;
				
// for (var i = 0; i < banHangDetailDTOs.length; i++) {
// var banHangDetailDTO = banHangDetailDTOs[i];
// total += banHangDetailDTO.total;
// totalQuantity += banHangDetailDTO.quantity;
// // tính tiền của sản phẩm khuyến mãi
// var banHangKhuyenMaiDTOs = banHangDetailDTO.banHangKhuyenMaiDTOs;
// if (banHangKhuyenMaiDTOs != null && banHangKhuyenMaiDTOs.length > 0) {
// for (var j = 0; j < banHangKhuyenMaiDTOs.length; j++) {
// var banHangKhuyenMaiDTO = banHangKhuyenMaiDTOs[j];
// var banHangKhuyenMaiDetailDTOs = banHangKhuyenMaiDTO
// .banHangKhuyenMaiDetailDTOs;
// if (banHangKhuyenMaiDetailDTOs != null && banHangKhuyenMaiDetailDTOs.length >
// 0) {
// for (var z = 0; z < banHangKhuyenMaiDetailDTOs.length; z++) {
// var totalKm = banHangKhuyenMaiDetailDTOs[z].total;
// // if (totalKm != 0) {
// total += totalKm;
// totalQuantity += banHangKhuyenMaiDetailDTOs[z].quantity;
// // }
// }
// }
// }
// }
// }

				
				/*
				 * @tìm khuyến mãi giảm giá theo hóa đơn
				 */
				total = roundCus(total,0);
				var indexTab = findIndexTab();
				var tabUpdate = $scope.tabs[indexTab];
				banHangDTO.total = total;
				// cài đặt khuyến mãi khách hàng
				banHangDTO = settingDiscountByChuongTrinhKM(banHangDTO);
				
				// thêm khuyến mãi hóa đơn tặng hàng, giảm giá mua hàng, sử dụng
				// tổng tiền hàng
				// (total) để tính
				var resultBanHangDTO = await settingChuongTrinhKmHoaDonTangHang(banHangDTO);
				banHangDTO = resultBanHangDTO.banHangDTO;
				banHangDetailDTOs = banHangDTO.banHangDetailDTOs
				tabUpdate.banHangDTO = banHangDTO;
				// tính lại tổng bill
				resultTinhToanTienBill = tinhToanTienBill(banHangDetailDTOs);
				total = resultTinhToanTienBill.total;
				totalQuantity = resultTinhToanTienBill.totalQuantity;
				
				// tính lại số lượng, tổng tiền
				var resultTinhToanTienKmHDTrongBill = utilityLib.tinhToanTienKmHDTrongBill(banHangDTO);
				var tongTienKhuyenMaiHD = resultTinhToanTienKmHDTrongBill.tongTienKhuyenMaiHD;
				var tongSoLuongKhuyenMaiHD = resultTinhToanTienKmHDTrongBill.tongSoLuongKhuyenMaiHD;
				
				total = total + tongTienKhuyenMaiHD;
				total = roundCus(total,0);
				totalQuantity = totalQuantity + tongSoLuongKhuyenMaiHD;
				
				// cài đặt thông tin giảm giá, cần trả, tiền thừa của hóa đơn
				var resultCaiDatThongTinGiamGiaCanTraTienThua = caiDatThongTinGiamGiaCanTraTienThua(banHangDTO,total,totalQuantity,resultTinhToanTienBill.tongTienChietKhauSP);
				var banHangDTOResultUpdate = resultCaiDatThongTinGiamGiaCanTraTienThua.banHangDTO;
				tabUpdate.banHangDTO = banHangDTOResultUpdate;
// var discount = tabUpdate.banHangDTO.discount;
// var typeDiscount = tabUpdate.banHangDTO.typeDiscount;
// if (typeDiscount != null && $scope.PERCENT === typeDiscount) {
// discount = tabUpdate.banHangDTO.percentDiscount * total / 100;
// }
// var percenDiscount = tabUpdate.banHangDTO.percentDiscount;
// if (typeDiscount != null && $scope.VND === typeDiscount && total != 0) {
// percenDiscount = discount * 100 / total;
// }
// discount = roundCus(discount,0);
// tabUpdate.banHangDTO.discount = discount;
// tabUpdate.banHangDTO.percentDiscount = percenDiscount;
// var canTra = total - discount + tabUpdate.banHangDTO.otherPrice;
// tabUpdate.banHangDTO.canTra = canTra;
// // var khachDuaNumber = parseInt(banHangDTO.khachDua.replace(/,/g, ""), 10);
// var khachDuaNumber = banHangDTO.khachDua;
// if ($scope.tabIndexChild != 2) {
// var tienThua = khachDuaNumber - canTra;
// tabUpdate.banHangDTO.tienThua = tienThua;
// } else {
// var tienThua = canTra;
// tabUpdate.banHangDTO.tienThua = tienThua;
// }
// tabUpdate.banHangDTO.total = total;
// tabUpdate.banHangDTO.totalQuantity = totalQuantity;
				
				
				banHangDetailDTOs = sortDefaut(banHangDetailDTOs);
				tabUpdate.banHangDTO.banHangDetailDTOs = banHangDetailDTOs;
				
				$scope.tabs[indexTab] = tabUpdate;
				
				// send cây bảng giá
				
				try {
					utilityLib.settingCayBangGiaCanTT(banHangDTO);
					utilityLib.settingCayBangGiaKhachTT(banHangDTO);
				} catch (e) {
				}
				
//				gửi sang màn hình phụ
				sendBroadcast(tabUpdate.banHangDTO);
				
				/* clickBtnUpdateView(); */
		  	}
		  	var LOAI_KM_HD_GIAMGIA = 'hoaDonGiamGia';
		  	async function settingChuongTrinhKmHoaDonTangHang(banHangDTO){
		  		var banHangKhuyenMaiDTOHD = [];
		  		var tongTienHangHD = banHangDTO.total;
		  		var chuongTrinhKhuyenMaiDetailDTOs = [];
		  		var chuongTrinhKhuyenMaiDetailDTOsMain = $scope.chuongTrinhKhuyenMaiDetails.filter(item => item.tongTienHang !== 0);
				var now = new Date();
				var currentHour = now.getHours();
				var tongTienHangHDMaxArray = [];
				var tongTienHangHDMax = 0;
				var chuongTrinhKhuyenMaiIdMax = 0;
				
				var banHangDetailDTOCheckBills = banHangDTO.banHangDetailDTOs;
				var banHangDetailDTOAndChuongTrinhKmDetailIdBillTemp = [];
				// kiểm xem có chương trình khuyến mãi giảm giá hay không, nếu
				// có thì tính tongTienCuaSPKmTrongBill2 và
				// add vào banHangDetailDTOBillTemp. Để tính vào tổng bill nếu
				// tongTienHangHD không đủ số tiền khuyến mãi.
				var banHangKhuyenMaiDTOHDCheckBill2Arr = banHangDTO.banHangKhuyenMaiDTOHD;
				var tongTienCuaSPKmTrongBill2 = 0;
				var chuongTrinhKhuyenMaiSelectAddArr = [];
				if (banHangKhuyenMaiDTOHDCheckBill2Arr?.length > 0) {
					banHangKhuyenMaiDTOHDCheckBill2Arr.forEach(banHangKhuyenMaiDTOHDCheckBill2 => {
						if(HINH_THUC_KM_HOADON_GIAM_GIA_HANG === banHangKhuyenMaiDTOHDCheckBill2.hinhThucKhuyenMaiDetailCode){
							var banHangKhuyenMaiDetailDTOsCheckBill = banHangKhuyenMaiDTOHDCheckBill2.banHangKhuyenMaiDetailDTOs;
							if (banHangKhuyenMaiDetailDTOsCheckBill?.length > 0) {
								banHangKhuyenMaiDetailDTOsCheckBill.forEach(banHangKhuyenMaiDetailDTOCheckBill => {
									var priceBanHangKhuyenMaiDetailDTOCheckBill = banHangKhuyenMaiDetailDTOCheckBill.unitPrice;
									var productCokieDTOCheckBillKm = banHangKhuyenMaiDetailDTOCheckBill.productCokieDTO;
									var quantityProductCokieDTOCheckBillKm = banHangKhuyenMaiDetailDTOCheckBill.quantity;
									var tt = quantityProductCokieDTOCheckBillKm * priceBanHangKhuyenMaiDetailDTOCheckBill;
									tongTienCuaSPKmTrongBill2 += tt;
									
									// add sp km vào ds tạm trong bill
									
									var sttMax = 0;
									if(banHangDetailDTOCheckBills.length > 0){
										sttMax = banHangDetailDTOCheckBills[0].stt;
									}
									// lấy ra số tt lớn nhất
								  	sttMax = sttMax + 1;
									var banHangDetailDTO = settingBanHangDetailDTOByProductDTO(productCokieDTOCheckBillKm,quantityProductCokieDTOCheckBillKm,banHangKhuyenMaiDetailDTOCheckBill.unitPrice,sttMax);
// banHangDetailDTOBillTemp.push(banHangDetailDTO);
									var banHangDetailDTOAndChuongTrinhKmDetailId = {
											chuongTrinhKhuyenMaiDetailId:banHangKhuyenMaiDetailDTOCheckBill.chuongTrinhKhuyenMaiDetailId,
											banHangDetailDTO:banHangDetailDTO
									};
									banHangDetailDTOAndChuongTrinhKmDetailIdBillTemp.push(banHangDetailDTOAndChuongTrinhKmDetailId);
								});
							}
						}
					})
				}
				var resultCaiDatChuongTrinhKhuyenMaiIdMaxTongTienHangHDMaxTongTienHangHDMaxArray 
					= utilityLib.caiDatChuongTrinhKhuyenMaiIdMaxTongTienHangHDMaxTongTienHangHDMaxArray(chuongTrinhKhuyenMaiDetailDTOsMain,tongTienHangHD,tongTienCuaSPKmTrongBill2);
				chuongTrinhKhuyenMaiIdMax = resultCaiDatChuongTrinhKhuyenMaiIdMaxTongTienHangHDMaxTongTienHangHDMaxArray.chuongTrinhKhuyenMaiIdMax;
				tongTienHangHDMax = resultCaiDatChuongTrinhKhuyenMaiIdMaxTongTienHangHDMaxTongTienHangHDMaxArray.tongTienHangHDMax;
				tongTienHangHDMaxArray = resultCaiDatChuongTrinhKhuyenMaiIdMaxTongTienHangHDMaxTongTienHangHDMaxArray.tongTienHangHDMaxArray;
// chuongTrinhKhuyenMaiDetailDTOsMain.forEach(detail => {
// var chuongTrinhKhuyenMaiIdKm = detail.chuongTrinhKhuyenMaiId;
// var tongTienHangKM = detail.tongTienHang;
// var tongTienHangHDSoSanh = tongTienHangHD;
// if (tongTienHangHD < tongTienHangKM) {
// tongTienHangHDSoSanh = tongTienHangHD + tongTienCuaSPKmTrongBill2;
// }
// if (tongTienHangHDSoSanh >= tongTienHangKM) {
// if (tongTienHangHDMax <= tongTienHangKM || chuongTrinhKhuyenMaiIdMax !==
// chuongTrinhKhuyenMaiIdKm) {
// // if (chuongTrinhKhuyenMaiIdMax === chuongTrinhKhuyenMaiIdKm) {
// // Remove the previous max value for the same chuongTrinhKhuyenMaiId
// let indexRemove = tongTienHangHDMaxArray.indexOf(tongTienHangHDMax);
// if (indexRemove !== -1) {
// tongTienHangHDMaxArray.splice(indexRemove, 1);
// }
// // }
// chuongTrinhKhuyenMaiIdMax = chuongTrinhKhuyenMaiIdKm;
// tongTienHangHDMax = tongTienHangKM;
// tongTienHangHDMaxArray.push(tongTienHangKM);
// }
// }
// });
				// có giới hạn số lượng km
				/*
				 * @Nếu không đủ điều kiện km, thì sẽ add sản phẩm khuyến mãi
				 * giảm giá vào trong đơn hàng
				 */
				if(tongTienHangHDMaxArray.length === 0){
					// ko có km
					var banHangDetailDTOBillTemp = [];
					if(banHangDetailDTOAndChuongTrinhKmDetailIdBillTemp?.length > 0){
						banHangDetailDTOAndChuongTrinhKmDetailIdBillTemp.forEach(banHangDetailDTOAndChuongTrinhKmDetailId =>{
							banHangDetailDTOBillTemp.push(banHangDetailDTOAndChuongTrinhKmDetailId.banHangDetailDTO);
						});
					}
					var resultCapNhatSanPhamKmHDVaoDonHang = utilityLib.capNhatSanPhamKmHDVaoDonHang(banHangDetailDTOBillTemp,banHangDTO);
					var banHangDetailDTOsUpdate = resultCapNhatSanPhamKmHDVaoDonHang.banHangDetailDTOsUpdate;
// var tongTienHangHDUpdate = 0;
// banHangDetailDTOsUpdate.forEach(detail => {
// tongTienHangHDUpdate += detail.total;
// });
//					
// var
// resultCaiDatChuongTrinhKhuyenMaiIdMaxTongTienHangHDMaxTongTienHangHDMaxArray
// =
// caiDatChuongTrinhKhuyenMaiIdMaxTongTienHangHDMaxTongTienHangHDMaxArray(chuongTrinhKhuyenMaiDetailDTOsMain,tongTienHangHDUpdate,0);
// chuongTrinhKhuyenMaiIdMax =
// resultCaiDatChuongTrinhKhuyenMaiIdMaxTongTienHangHDMaxTongTienHangHDMaxArray.chuongTrinhKhuyenMaiIdMax;
// tongTienHangHDMax =
// resultCaiDatChuongTrinhKhuyenMaiIdMaxTongTienHangHDMaxTongTienHangHDMaxArray.tongTienHangHDMax;
// tongTienHangHDMaxArray =
// resultCaiDatChuongTrinhKhuyenMaiIdMaxTongTienHangHDMaxTongTienHangHDMaxArray.tongTienHangHDMaxArray;
// if(tongTienHangHDMaxArray.length === 0){
						banHangDTO.banHangDetailDTOs = resultCapNhatSanPhamKmHDVaoDonHang.banHangDetailDTOsUpdate;
// }
				}
				chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai = null;
				if(tongTienHangHDMaxArray.length > 0){
					var doiTuongKhachHangObject = utilityLib.convertStringToObject(banHangDTO.doiTuongKhachHangDTO);
					for (var i = 0; i < chuongTrinhKhuyenMaiDetailDTOsMain.length; i++) {
						var chuongTrinhKhuyenMaiDetail = chuongTrinhKhuyenMaiDetailDTOsMain[i];
						var tongTienHangKM = chuongTrinhKhuyenMaiDetail.tongTienHang;
						if(tongTienHangHDMaxArray.includes(tongTienHangKM)){
							var startDate = utilityLib.convertStringToDateTime(chuongTrinhKhuyenMaiDetail.startDate);
							var endDate = utilityLib.convertStringToDateTime(chuongTrinhKhuyenMaiDetail.endDate);
							if (now >= startDate && now <= endDate) {
								if(chuongTrinhKhuyenMaiDetail.gioStr === undefined 
										|| chuongTrinhKhuyenMaiDetail.gioStr === null 
										|| chuongTrinhKhuyenMaiDetail.gioStr.includes(',' + currentHour + ',')){
									if('HD-MUAHANG-NHOMHANG-TANGHANG' === chuongTrinhKhuyenMaiDetail.hinhThucKhuyenMaiDetailCode){
										// kiểm tra số lượng mua, 5751
										// 4164
										var quantityMuaKM = chuongTrinhKhuyenMaiDetail.quantityMua;
										var quantityMua = findQuantityMua(chuongTrinhKhuyenMaiDetail, banHangDetailDTOCheckBills);
										if (quantityMuaKM > quantityMua) {
											continue;
										}
									}
									// kiểm tra đối tượng khách hàng
									var doiTuongKhachHangsJson = utilityLib.convertStringToObject(chuongTrinhKhuyenMaiDetail.doiTuongKhachHangs);;
									var checkAddCTKM = false;
									if(doiTuongKhachHangsJson === null ||
											doiTuongKhachHangObject === null){
										checkAddCTKM = true;
									}else{
										var doiTuongKhachHangArr = doiTuongKhachHangsJson;
										for (var j = 0; j < doiTuongKhachHangArr.length; j++) {
											var doiTuongKhachHang = doiTuongKhachHangArr[j];
											if(doiTuongKhachHang.doiTuongKhachHangCode === doiTuongKhachHangObject.doiTuongKhachHangCode){
												checkAddCTKM = true;
												break;
											}
										}
									}
									// kiểm tra xem chương trình km detail có
									// giới hạn số lượng km không
									if(checkAddCTKM){
										var gioiHanSoLuongKhuyenMai = chuongTrinhKhuyenMaiDetail.gioiHanSoLuongKhuyenMai;
										if(gioiHanSoLuongKhuyenMai){
											try{
												await utilityDongBo.timChuongTrinhKhuyenMaiDetailTheoId(chuongTrinhKhuyenMaiDetail.id);
											}catch(e){
											}
											if(chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai !== undefined && chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai !== null){
												if(chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai.soLuongDaKM >= chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai.soLuongToiDaKM){
													checkAddCTKM = false;
												}
												chuongTrinhKhuyenMaiDetailDTOsMain[i].soLuongDaKM = chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai.soLuongDaKM;
												chuongTrinhKhuyenMaiDetailDTOsMain[i].soLuongToiDaKM = chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai.soLuongToiDaKM; 
											}
										}
									}
									
									if(checkAddCTKM){
										chuongTrinhKhuyenMaiDetailDTOs.push(chuongTrinhKhuyenMaiDetail);
									}
								}
							}
						}
					}
				}
				
				// để hiển thị chương trình khuyến mãi được chọn
				var chuongTrinhKhuyenMaiSelect = null;
				// để hiển thị khi click vào hộp quà
				var chuongTrinhKhuyenMaisMain = [];
				var productDTO6KmHD = null;
				var size = chuongTrinhKhuyenMaiDetailDTOs.length;
				var km = false;
				var discount = 0;
				var percentDiscount = 0;
				var typeDiscountMain = null;
				var soLuongDaKM = 0;
				var soLuongToiDaKM = 0;
				if(chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai !== null){
					soLuongDaKM = chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai.soLuongDaKM;
					soLuongToiDaKM = chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai.soLuongToiDaKM;
				}
				if(size > 0){
					var chuongTrinhKhuyenMaisGroup = chuongTrinhKhuyenMaiDetailDTOs.reduce(function (result, item) {
						  if (!result[item.chuongTrinhKhuyenMaiCode]) {
						    result[item.chuongTrinhKhuyenMaiCode] = [];
						  }
						  	result[item.chuongTrinhKhuyenMaiCode].push(item);
						  return result;
						}, {});
					// Iterate over the keys (codes)
					for (var code in chuongTrinhKhuyenMaisGroup) {
					  if (chuongTrinhKhuyenMaisGroup.hasOwnProperty(code)) {
					    var items = chuongTrinhKhuyenMaisGroup[code];
					    var chuongTrinhKhuyenMaiDetailId = ',';
					    for (var i = 0; i < items.length; i++) {
					    	chuongTrinhKhuyenMaiDetailId += items[i].id + ',';
					    }
					    var chuongTrinhKhuyenMaiId = items[0].chuongTrinhKhuyenMaiId;
					    var quantityKM = items[0].quantityTang;
					    
					    var typeDiscount = items[0].typeDiscount;
						var khuyenMaiNote = '';
						if(typeDiscount !== undefined && '' !== typeDiscount){
							khuyenMaiNote = 'Giảm ';
							if($scope.VND === typeDiscount){
								khuyenMaiNote = khuyenMaiNote + utilityLib.formatNumber(items[0].discount) + ' đ';
							}else{
								khuyenMaiNote = khuyenMaiNote + utilityLib.formatNumber(items[0].percentDiscount) + ' %';
							}
						}else{
							khuyenMaiNote = ('Số lượng KM: ' + utilityLib.formatNumber(quantityKM) + ' sản phẩm. ');
						}
						var chuongTrinhKhuyenMai = new ChuongTrinhKhuyenMai(
								chuongTrinhKhuyenMaiId,
							    items[0].chuongTrinhKhuyenMaiCode,
							    items[0].chuongTrinhKhuyenMaiName,
							    khuyenMaiNote,
							    quantityKM,
							    [],
							    false,
							    items[0].hinhThucKhuyenMaiName,
							    items[0].hinhThucKhuyenMaiDetailName,
							    items[0].hangTangKhongNhanSoLuong,
							    items[0].hinhThucKhuyenMaiDetailCode,
							    chuongTrinhKhuyenMaiDetailId,
							    items[0].tongTienHang,
							    items[0].gioiHanSoLuongKhuyenMai,
							    soLuongDaKM,
							    soLuongToiDaKM
						);
						
					    chuongTrinhKhuyenMaisMain.push(chuongTrinhKhuyenMai);
					  }
					}
					var banHangKhuyenMaiDTOHDCheckArr = banHangDTO.banHangKhuyenMaiDTOHD;
					var chuongTrinhKhuyenMaiSelectCheckArr = banHangDTO.chuongTrinhKhuyenMaiSelect;
// if(banHangKhuyenMaiDTOHDCheckArr !== undefined &&
// banHangKhuyenMaiDTOHDCheckArr !== null &&
// banHangKhuyenMaiDTOHDCheckArr.length === 1){
					if(banHangKhuyenMaiDTOHDCheckArr !== undefined && banHangKhuyenMaiDTOHDCheckArr !== null){
						for(var a = 0; a < banHangKhuyenMaiDTOHDCheckArr.length;a++){
							var banHangKhuyenMaiDTOHDCheck = banHangKhuyenMaiDTOHDCheckArr[a];
							if(banHangKhuyenMaiDTOHDCheck.chonKm){
								var chuongTrinhKhuyenMaiSelectInBill = null;
								if(chuongTrinhKhuyenMaiSelectCheckArr !== undefined && chuongTrinhKhuyenMaiSelectCheckArr !== null && chuongTrinhKhuyenMaiSelectCheckArr.length > 0){
									for(var b = 0; b < chuongTrinhKhuyenMaiSelectCheckArr.length;b++){
										var chuongTrinhKhuyenMaiSelectCheck = chuongTrinhKhuyenMaiSelectCheckArr[b];
										try{
											chuongTrinhKhuyenMaiSelectInBill = 
												chuongTrinhKhuyenMaiDetailDTOs.find(item => chuongTrinhKhuyenMaiSelectCheck.chuongTrinhKhuyenMaiDetailId.includes(',' + item.id + ','));
										} catch (e) {
											try{
												chuongTrinhKhuyenMaiSelectInBill = 
													chuongTrinhKhuyenMaiDetailDTOs.find(item => chuongTrinhKhuyenMaiSelectCheck.chuongTrinhKhuyenMaiDetailId === item.id);
											}catch(e1){
											}
										}
										if(chuongTrinhKhuyenMaiSelectInBill !== undefined && chuongTrinhKhuyenMaiSelectInBill !== null){
											break;
										}
									}
								}
								
								if(chuongTrinhKhuyenMaiSelectInBill !== undefined && chuongTrinhKhuyenMaiSelectInBill !== null){
// chuongTrinhKhuyenMaiDetailDTOs = [];
// chuongTrinhKhuyenMaiDetailDTOs.push(chuongTrinhKhuyenMaiSelectInBill);
// size = chuongTrinhKhuyenMaiDetailDTOs.length;
								}else{
									banHangKhuyenMaiDTOHDCheckArr[a].chonKm = false;
								}
							}
						}
						banHangDTO.banHangKhuyenMaiDTOHD = banHangKhuyenMaiDTOHDCheckArr;
					}
					km = true;
					var hinhThucKhuyenMaiDetailCodeOne = chuongTrinhKhuyenMaiDetailDTOs[0].hinhThucKhuyenMaiDetailCode;
					// tìm xem danh sách đã km có nằm trong chương trình km hiện
					// tại hay ko
					if(banHangDetailDTOAndChuongTrinhKmDetailIdBillTemp?.length > 0){
						var banHangDetailDTOBillTemp = [];
						banHangDetailDTOAndChuongTrinhKmDetailIdBillTemp.forEach(banHangDetailDTOAndChuongTrinhKmDetailId =>{
							var chuongTrinhKhuyenDetailIdInBill = banHangDetailDTOAndChuongTrinhKmDetailId.chuongTrinhKhuyenMaiDetailId;
							var banHangDetailDTOAndChuongTrinhKmDetailIdInBillNotFoud = null;
							chuongTrinhKhuyenMaiDetailDTOs.forEach(chuongTrinhKhuyenMaiDetailDTO => {
								if(chuongTrinhKhuyenDetailIdInBill === chuongTrinhKhuyenMaiDetailDTO.id){
									banHangDetailDTOAndChuongTrinhKmDetailIdInBillNotFoud = banHangDetailDTOAndChuongTrinhKmDetailId;
								}
							});
							if(banHangDetailDTOAndChuongTrinhKmDetailIdInBillNotFoud === null){
								banHangDetailDTOBillTemp.push(banHangDetailDTOAndChuongTrinhKmDetailId.banHangDetailDTO);
							}
							
						});
						if(banHangDetailDTOBillTemp?.length > 0){
							var resultCapNhatSanPhamKmHDVaoDonHang = utilityLib.capNhatSanPhamKmHDVaoDonHang(banHangDetailDTOBillTemp,banHangDTO);
							var banHangDetailDTOsUpdate = resultCapNhatSanPhamKmHDVaoDonHang.banHangDetailDTOsUpdate;
							banHangDTO.banHangDetailDTOs = resultCapNhatSanPhamKmHDVaoDonHang.banHangDetailDTOsUpdate;
						}
					}
					chuongTrinhKhuyenMaiDetailDTOs.forEach(chuongTrinhKhuyenMaiDetailDTO => {
						var productDTO6One = null;
						km = true;
// var chuongTrinhKhuyenMaiDetailDTO = chuongTrinhKhuyenMaiDetailDTOs[0];
						var id = chuongTrinhKhuyenMaiDetailDTO.id;
						// kiểm tra xem thuộc loại khuyến mãi nào: sản phẩm,
						// nhóm hàng
						var typeTang = chuongTrinhKhuyenMaiDetailDTO.loaiKMTang;
						var checkOneKm = false;
						/*
						 * @ngày 27-5-2024: bộ phận thu ngân yêu cầu ko đều xuất
						 * ra sản phẩm khuyến mãi của HĐ, người yêu cầu là Thảo,
						 * Hồng Anh
						 */
						/*
						 * @ngày 29-5-2024: Chị Hạnh yêu cầu, kiểm tra tổng tiền
						 * của các sản phẩm mà nằm ngoài sản phẩm trong chương
						 * trình km được gợi ý. Nếu trong đơn hàng có sản phẩm
						 * khuyến mãi, thì hệ thống sẽ tự đưa gợi ý khuyến mãi
						 * phù hợp với số lượng trong chương trình khuyến mãi.
						 * Nếu tổng số lượng sản phẩm nằm ngoài sp trong ctkm mà
						 * ko đủ tổng tiền km, thì hệ thống sẽ tính luôn sp km
						 * với số lượng ít nhất để đạt được tổng tiền khuyến mãi
						 */
						switch (typeTang) {
						case LOAI_KM_HD_GIAMGIA:
// typeDiscount = chuongTrinhKhuyenMaiDetailDTO.typeDiscount;
// if($scope.VND === typeDiscount){
// discount = chuongTrinhKhuyenMaiDetailDTO.discount;
// }else{
// percentDiscount = chuongTrinhKhuyenMaiDetailDTO.percentDiscount;
// }
// checkOneKm = true;
							break;
						default:
							// tặng hàng hoặc giảm giá hàng
							var productDTO6sKM = [];
							var productIdTangStr = chuongTrinhKhuyenMaiDetailDTO.productIdStrTang;
							if (productIdTangStr != null) {
								var productIdTangs = [];
								var productIdTangArr = productIdTangStr.split(",");
								for (var i = 0; i < productIdTangArr.length; i++) {
									var productIdTang = parseInt(productIdTangArr[i]);
									if (isNaN(productIdTang) === false) {
										productIdTangs.push(productIdTang);
									}
								}
								if (productIdTangs.length == 1) {
									checkOneKm = true;
									var productArray = $scope.data;
								    productArray.filter(function(option) {
								       try {
								    	   var id = option.id;
									       for (var i = 0; i < productIdTangs.length; i++) {
									    	   if (id === productIdTangs[i]) {
										    	   productDTO6sKM.push(option);
										       }
									       }
										} catch (e) {
										}
									});
									for (var i = 0; i < productDTO6sKM.length; i++) {
										productDTO6One = productDTO6sKM[i];
									}
								} else {
									// có nhiều chương trình
									// khuyến mãi
									km = true;
								}
							}else {
								// nhóm hàng tặng
								var categoryStrIdTangAll = chuongTrinhKhuyenMaiDetailDTO
										.categoryIdStrTangAll;
								if (categoryStrIdTangAll != null) {
									var categoryIdTangArr = categoryStrIdTangAll.split(",");
									var categoryIdTangAlls = [];
									for (var i = 0; i < categoryIdTangArr.length; i++) {
										var idStr = categoryIdTangArr[i];
										if ("" !== idStr) {
											var categoryId = parseInt(idStr.trim());
											categoryIdTangAlls.push(categoryId);
										}
									}
									var productDTO6sSearch = [];
									var productArray = $scope.data;
									productArray.filter(function(option) {
										for (var i = 0; i < categoryIdTangAlls.length; i++) {
											try {
												var categoryId = categoryIdTangAlls[i];
												if(categoryId === option.categoryId){
													productDTO6sSearch.push(option);
												}
											} catch (e) {
											}
										}
									});
									// tìm category tặng
									if (productDTO6sSearch.length == 1) {
										checkOneKm = true;
										productDTO6One = productDTO6sSearch[0];
									}
								}
							}
							
							if(checkOneKm){
								
							}
							break;
						}
						if(checkOneKm){
							/*
							 * @
							 */
							
							var quantityKM = chuongTrinhKhuyenMaiDetailDTO.quantityTang;
							typeDiscountMain = chuongTrinhKhuyenMaiDetailDTO.typeDiscount;
							var khuyenMaiNote = '';
							if(typeDiscountMain !== undefined && '' !== typeDiscountMain && typeDiscountMain !== null){
								khuyenMaiNote = 'Giảm ';
								if($scope.VND === typeDiscount){
									khuyenMaiNote = khuyenMaiNote + utilityLib.formatNumber(chuongTrinhKhuyenMaiDetailDTO.discount) + ' đ';
								}else{
									khuyenMaiNote = khuyenMaiNote + utilityLib.formatNumber(chuongTrinhKhuyenMaiDetailDTO.percentDiscount) + ' %';
								}
							}else{
								khuyenMaiNote = ('Số lượng KM: ' + utilityLib.formatNumber(quantityKM) + ' sản phẩm. ');
							}
							var hinhThucKhuyenMaiDetailCode = chuongTrinhKhuyenMaiDetailDTO.hinhThucKhuyenMaiDetailCode;
							chuongTrinhKhuyenMaiSelect = new ChuongTrinhKhuyenMai(
									chuongTrinhKhuyenMaiDetailDTO.chuongTrinhKhuyenMaiId,
									chuongTrinhKhuyenMaiDetailDTO.chuongTrinhKhuyenMaiCode,
									chuongTrinhKhuyenMaiDetailDTO.chuongTrinhKhuyenMaiName,
									null,
									quantityKM,
									[],
									false,
									chuongTrinhKhuyenMaiDetailDTO.hinhThucKhuyenMaiName,
									chuongTrinhKhuyenMaiDetailDTO.hinhThucKhuyenMaiDetailName,
									chuongTrinhKhuyenMaiDetailDTO.hangTangKhongNhanSoLuong,
									hinhThucKhuyenMaiDetailCode,
									chuongTrinhKhuyenMaiDetailDTO.id,
									chuongTrinhKhuyenMaiDetailDTO.tongTienHang,
									chuongTrinhKhuyenMaiDetailDTO.gioiHanSoLuongKhuyenMai,
									soLuongDaKM,
									soLuongToiDaKM
							);
							if(productDTO6One !== undefined && productDTO6One !== null){
// for(var a = 0; a < banHangKhuyenMaiDTOHDCheckArr.length;a++){
// var banHangKhuyenMaiDTOHDCheck = banHangKhuyenMaiDTOHDCheckArr[a];
// if(banHangKhuyenMaiDTOHDCheck.chuongTrinhKhuyenMaiId ===
// chuongTrinhKhuyenMaiSelect.id){
										// làm tiếp
										var banHangDetailDTOBill = null;
										if(HINH_THUC_KM_HOADON_TANG_HANG === hinhThucKhuyenMaiDetailCode){
											var chonKm = false;
											if(banHangKhuyenMaiDTOHDCheckArr !== undefined && banHangKhuyenMaiDTOHDCheckArr !== null 
													&& banHangKhuyenMaiDTOHDCheckArr.length > 0){
												for(var a = 0; a < banHangKhuyenMaiDTOHDCheckArr.length;a++){
													var banHangKhuyenMaiDTOHDCheck = banHangKhuyenMaiDTOHDCheckArr[a];
													if(banHangKhuyenMaiDTOHDCheck.chuongTrinhKhuyenMaiId === chuongTrinhKhuyenMaiSelect.id){
														if(banHangKhuyenMaiDTOHDCheck !== undefined && banHangKhuyenMaiDTOHDCheck !== null){
															chonKm = banHangKhuyenMaiDTOHDCheck.chonKm;
														}
													}
												}
											}
											if(!chonKm){
												checkOneKm = false;
											}
										}
										if(HINH_THUC_KM_HOADON_GIAM_GIA_HANG === hinhThucKhuyenMaiDetailCode){
											// chương trình giảm giá hàng
											/*
											 * @29-5-2024: chị Hạnh yêu cầu
											 * @kiểm tra xem tổng sản phẩm (trừ
											 * sản phẩm khuyến mãi) có đủ số
											 * tiền khuyến mãi hóa đơn hay không
											 */
											var productCodeKM = productDTO6One.codekiot;
											var totalBillTruKm = 0
											for (var i = 0; i < banHangDetailDTOCheckBills.length; i++) {
												var banHangDetailDTOCheckBill = banHangDetailDTOCheckBills[i];
												var productCheckBill = banHangDetailDTOCheckBill.productCokieDTO;
												var productCodeCheckBill = productCheckBill.codekiot;
												if(productCodeKM !== productCodeCheckBill){
													totalBillTruKm += banHangDetailDTOCheckBill.total;
												}else{
													// có sản phẩm km trong bill
													if(banHangDetailDTOCheckBill.quantity >= 0){
														banHangDetailDTOBill = banHangDetailDTOCheckBill;
													}
												}
												
											}
											var totalCTKM = chuongTrinhKhuyenMaiDetailDTO.tongTienHang;
											var chuongTrinhKhuyenMaiId = chuongTrinhKhuyenMaiDetailDTO.chuongTrinhKhuyenMaiId;
											if(banHangDTO.banHangKhuyenMaiDTOHD !== undefined && banHangDTO.banHangKhuyenMaiDTOHD !== null && banHangDTO.banHangKhuyenMaiDTOHD.length > 0){
												for(var a = 0; a < banHangDTO.banHangKhuyenMaiDTOHD.length;a++){
													var chuongTrinhKhuyenMaiIdInBill = banHangDTO.banHangKhuyenMaiDTOHD[a].chuongTrinhKhuyenMaiId;
													if(chuongTrinhKhuyenMaiIdInBill === chuongTrinhKhuyenMaiId){
														banHangDTO.banHangKhuyenMaiDTOHD[a].tongTienHang = totalCTKM;
													}
													
												}
											}
											
											var tongTienCuaSPKmTrongBill = 0;
											var quantityMinCuaSPKmTrongBill = 0;
											if(totalBillTruKm < totalCTKM){
												/*
												 * @nếu không đủ tiền km thì hệ
												 * thống sẽ cộng thêm sp km (nếu
												 * có), với số lượng ít nhất để
												 * đạt được tổng tiền km
												 */
												// sp km có trong bill
												if(banHangDetailDTOBill !== null){
													// tính thêm số lượng sp km
													// để dc tổng tiền km của
													// bill
													var quantityBanHangDetailDTOBill = banHangDetailDTOBill.quantity;
													var priceBanHangDetailDTOBill = banHangDetailDTOBill.price;
													if((totalBillTruKm + (quantityBanHangDetailDTOBill * priceBanHangDetailDTOBill)) < totalCTKM){
														var tinhQuantityAndTotalMin = true;
														var resultCaiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill = caiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill(banHangDTO,productDTO6One,
																totalBillTruKm,banHangDetailDTOBill,tinhQuantityAndTotalMin,chuongTrinhKhuyenMaiId);
														quantityMinCuaSPKmTrongBill = resultCaiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill.quantityMinCuaSPKmTrongBill;
														tongTienCuaSPKmTrongBill = resultCaiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill.tongTienCuaSPKmTrongBill;
													}else{
														quantityMinCuaSPKmTrongBill = utilityLib.tinhQuantityMinTrongBill(quantityBanHangDetailDTOBill
																,priceBanHangDetailDTOBill,totalBillTruKm,totalCTKM).quantityMinCuaSPKmTrongBill;
													}
													
													if(quantityBanHangDetailDTOBill >= quantityMinCuaSPKmTrongBill ){
														tongTienCuaSPKmTrongBill = quantityMinCuaSPKmTrongBill * priceBanHangDetailDTOBill;
// var quantityBanHangDetailDTOBillUpdate = quantityBanHangDetailDTOBill -
// quantityMin;
// banHangDetailDTOBill.quantity = quantityBanHangDetailDTOBillUpdate;
// banHangDetailDTOBill.total = quantityBanHangDetailDTOBillUpdate *
// priceBanHangDetailDTOBill;
													}
												}else{
													var tinhQuantityAndTotalMin = true;
													var resultCaiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill = caiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill(banHangDTO,productDTO6One,totalBillTruKm,
															banHangDetailDTOBill,tinhQuantityAndTotalMin,chuongTrinhKhuyenMaiSelect.id);
													quantityMinCuaSPKmTrongBill = resultCaiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill.quantityMinCuaSPKmTrongBill;
													tongTienCuaSPKmTrongBill = resultCaiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill.tongTienCuaSPKmTrongBill;
												}
											}
											if((totalBillTruKm + tongTienCuaSPKmTrongBill) >= totalCTKM){
												var banHangDetailDTOHaveBill = false;
												// trong đơn hàng có sản phẩm km
												if(banHangDetailDTOBill !== null){
													var productBill = banHangDetailDTOBill.productCokieDTO;
													// kiểm tra xem có chọn
													// khuyến mãi hóa đơn hay
													// chưa
													var tinhQuantityAndTotalMin = false;
													var resultCaiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill = caiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill(banHangDTO,productBill,totalBillTruKm,banHangDetailDTOBill,
															tinhQuantityAndTotalMin,chuongTrinhKhuyenMaiSelect.id);
													banHangDetailDTOBill = resultCaiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill.banHangDetailDTOBill;
													banHangDetailDTOHaveBill = true;
													if(banHangDetailDTOBill !== undefined && banHangDetailDTOBill !== null && banHangDetailDTOBill.quantity === quantityMinCuaSPKmTrongBill){
														checkOneKm = false;
													}
												}else{
													// kiểm tra xem có danh sách
													// khuyến mãi hay không, nếu
													// có thì cộng lại số lượng
													// khuyến mãi vào đơn hàng,
													// và remove ra khỏi danh
													// sách khuyến mãi
													var banHangKhuyenMaiDTOHDCheckBillArr = banHangDTO.banHangKhuyenMaiDTOHD;
													if(banHangKhuyenMaiDTOHDCheckBillArr !== undefined && banHangKhuyenMaiDTOHDCheckBillArr !== null && banHangKhuyenMaiDTOHDCheckBillArr.length > 0){
														var danhDauKoTimThayCTKMInBill = true;
														for(var b = 0;b<banHangKhuyenMaiDTOHDCheckBillArr.length;b++){
															var banHangKhuyenMaiDTOHDCheckBill = banHangKhuyenMaiDTOHDCheckBillArr[b];
															if(banHangKhuyenMaiDTOHDCheckBill.chuongTrinhKhuyenMaiId === chuongTrinhKhuyenMaiDetailDTO.chuongTrinhKhuyenMaiId){
																danhDauKoTimThayCTKMInBill = false;
																var banHangKhuyenMaiDetailDTOsCheckBill = banHangKhuyenMaiDTOHDCheckBill.banHangKhuyenMaiDetailDTOs;
																if(banHangKhuyenMaiDetailDTOsCheckBill !== undefined && banHangKhuyenMaiDetailDTOsCheckBill !== null 
																		&& banHangKhuyenMaiDetailDTOsCheckBill.length > 0){
																	for (var i = 0; i < banHangKhuyenMaiDetailDTOsCheckBill.length; i++) {
																		var banHangKhuyenMaiDetailDTOCheckBill = banHangKhuyenMaiDetailDTOsCheckBill[i];
																		var productCokieDTOCheckBillKm = banHangKhuyenMaiDetailDTOCheckBill.productCokieDTO;
																		var quantityBill = banHangKhuyenMaiDetailDTOCheckBill.quantity;
																		
																		var quantityBanHangKhuyenMaiDetailDTOCheckBill = banHangKhuyenMaiDetailDTOCheckBill.quantity;
																		var unitPriceBanHangKhuyenMaiDetailDTOCheckBill = banHangKhuyenMaiDetailDTOCheckBill.unitPrice;
																		var banHangKhuyenMaiDetailDTOTrongBill = banHangDetailDTOCheckBills.find(item => item.productCokieDTO.codekiot === productCokieDTOCheckBillKm.codekiot);
																		if(banHangKhuyenMaiDetailDTOTrongBill !== undefined && banHangKhuyenMaiDetailDTOTrongBill !== null){
																			// cập
																			// nhật
																			// lại
																			// trong
																			// bill
																			banHangKhuyenMaiDetailDTOTrongBill.quantity = quantityBanHangKhuyenMaiDetailDTOCheckBill;
																			banHangKhuyenMaiDetailDTOTrongBill.total = quantityBanHangKhuyenMaiDetailDTOCheckBill * unitPriceBanHangKhuyenMaiDetailDTOCheckBill;
																			banHangDetailDTOBill = banHangKhuyenMaiDetailDTOTrongBill;
																		}else{
																			var sttMax = 0;
																			if(banHangDetailDTOCheckBills.length > 0){
																				sttMax = banHangDetailDTOCheckBills[0].stt;
																			}
																			// lấy
																			// ra
																			// số
																			// tt
																			// lớn
																			// nhất
																		  	sttMax = sttMax + 1;
																			var banHangDetailDTO = settingBanHangDetailDTOByProductDTO(productCokieDTOCheckBillKm,quantityBanHangKhuyenMaiDetailDTOCheckBill,unitPriceBanHangKhuyenMaiDetailDTOCheckBill,sttMax);
																			banHangDetailDTOBill = banHangDetailDTO;
																			banHangDetailDTOCheckBills.push(banHangDetailDTO);
																		}
																		
																		banHangDetailDTOHaveBill = true;
																	}
																	banHangKhuyenMaiDetailDTOsCheckBill = [];
																	banHangKhuyenMaiDTOHDCheckBillArr[b].banHangKhuyenMaiDetailDTOs = banHangKhuyenMaiDetailDTOsCheckBill;
// banHangDTO.banHangKhuyenMaiDTOHD.banHangKhuyenMaiDetailDTOs =
// banHangKhuyenMaiDetailDTOsCheckBill;
																	banHangDTO.banHangDetailDTOs = banHangDetailDTOCheckBills;
																}else{
																	checkOneKm = false;
																}
																break;
															}
														}
														banHangDTO.banHangKhuyenMaiDTOHD = banHangKhuyenMaiDTOHDCheckBillArr;
														// có ctkm hóa đơn trong
														// bill, nhưng không
														// phải là ctkm hóa đơn
														// trong vòng for,
														// và là
														// HINH_THUC_KM_HOADON_GIAM_GIA_HANG
														// thì sẽ không nhảy
														// khuyến mãi
														if(danhDauKoTimThayCTKMInBill){
															if(HINH_THUC_KM_HOADON_GIAM_GIA_HANG === hinhThucKhuyenMaiDetailCode){
																checkOneKm = false;
															}
														}
														
													}else{
														checkOneKm = false;
													}
												}
											}else{
												checkOneKm = false;
											}
										}
										if(checkOneKm){
											var productDTO6OnePrice = 0;
											var productDTO6OneUnitPrice = productDTO6One.giaban;
											var productDTO6OnePercentDiscount = 100;
											var productDTO6OneDiscount = productDTO6One.giaban;
											if(HINH_THUC_KM_HOADON_GIAM_GIA_HANG === hinhThucKhuyenMaiDetailCode){
												if(typeDiscountMain === $scope.VND){
													productDTO6OnePrice = productDTO6OneUnitPrice - chuongTrinhKhuyenMaiDetailDTO.discount;
													productDTO6OneDiscount = chuongTrinhKhuyenMaiDetailDTO.discount;
												}else if(typeDiscountMain === $scope.PERCENT){
													var percentDiscount = chuongTrinhKhuyenMaiDetailDTO.percentDiscount;
													var priceSub = 0;
													if(percentDiscount != 0){
														priceSub = productDTO6OneUnitPrice * percentDiscount/100;
														productDTO6OnePercentDiscount = percentDiscount;
														productDTO6OneDiscount = priceSub;
													}
													productDTO6OnePrice = productDTO6OneUnitPrice - priceSub;
												}
												
												/*
												 * @hệ thống tự tính khuyến mãi
												 * hàng giảm giá
												 */
												if(banHangDetailDTOBill !== undefined && banHangDetailDTOBill !== null){
													var quatityBanHangDetailDTOBill = banHangDetailDTOBill.quantity;
													const index = banHangDetailDTOCheckBills.findIndex(bill => bill.productCokieDTO.codekiot === banHangDetailDTOBill.productCokieDTO.codekiot);
													/*
													 * quantityMinCuaSPKmTrongBill:
													 * là số lượng nhỏ nhất để
													 * đáp ứng khuyến mãi trong
													 * bill, khi tổng của những
													 * sp khác không đủ tổng
													 * tiền khuyến mãi
													 */
													if(quantityMinCuaSPKmTrongBill !== 0){
														var quantityConLaiCuaSPKmTrongBill = quatityBanHangDetailDTOBill - quantityMinCuaSPKmTrongBill;
														var quantityConLaiCuaSPKmTrongBillUpdate = quantityMinCuaSPKmTrongBill;
														if(quantityConLaiCuaSPKmTrongBill <= quantityKM){
															quantityKM = quantityConLaiCuaSPKmTrongBill;
														}else{
															quantityConLaiCuaSPKmTrongBillUpdate = quatityBanHangDetailDTOBill - quantityKM;
														}
														if(quantityKM > 0){
															banHangDetailDTOBill.quantity = quantityConLaiCuaSPKmTrongBillUpdate;
															banHangDetailDTOBill.total = quantityConLaiCuaSPKmTrongBillUpdate * banHangDetailDTOBill.price;
															
															if (index !== -1) {
																banHangDetailDTOCheckBills.splice(index, 1, { ...banHangDetailDTOCheckBills[index], ...banHangDetailDTOBill });
															}
														}
														
													}else{
														if(quatityBanHangDetailDTOBill <= quantityKM){
															if(banHangDetailDTOBill !== null){
																quantityKM = quatityBanHangDetailDTOBill;
															}
															// đưa sản phẩm quét
															// trong đơn hàng
															// vào hết danh sách
															// khuyến mãi, và
															// remove ra khỏi
															// danh sách đơn
															// hàng
															if (index !== -1) {
																banHangDetailDTOCheckBills.splice(index, 1);
															}
															
														}else{
															quatityBanHangDetailDTOBill = quatityBanHangDetailDTOBill - quantityKM;
															// cập nhật lại số
															// lượng của sản
															// phẩm khuyến mãi
															banHangDetailDTOBill.quantity = quatityBanHangDetailDTOBill;
															banHangDetailDTOBill.total = quatityBanHangDetailDTOBill * banHangDetailDTOBill.price;
															
															if (index !== -1) {
																banHangDetailDTOCheckBills.splice(index, 1, { ...banHangDetailDTOCheckBills[index], ...banHangDetailDTOBill });
															}
															
														}
													}
												}
												
												// cập nhật lại danh sách đơn
												// hàng
												banHangDTO.banHangDetailDTOs = banHangDetailDTOCheckBills;
												
											}
											
											var banHangKhuyenMaiDetailDTOs = [];
											if(quantityKM > 0){
												var productDTO6OneTotal = quantityKM * productDTO6OnePrice;
												var banHangDetailKhuyenMaiDTO = {
														productCokieDTO:productDTO6One,
														quantity:quantityKM,
														unitPrice:productDTO6OneUnitPrice,
														typeDiscount:typeDiscountMain,
														discount:productDTO6OneDiscount,
														percentDiscount:productDTO6OnePercentDiscount,
														price:productDTO6OnePrice,
														total:productDTO6OneTotal,
														chuongTrinhKhuyenMaiId:chuongTrinhKhuyenMaiSelect.id,
														chuongTrinhKhuyenMaiName:chuongTrinhKhuyenMaiSelect.name,
														tongTienHang:chuongTrinhKhuyenMaiSelect.tongTienHang,
														chuongTrinhKhuyenMaiDetailId:chuongTrinhKhuyenMaiDetailDTO.id
												};
												banHangKhuyenMaiDetailDTOs.push(banHangDetailKhuyenMaiDTO);
												
												var chonKm = false;
												var banHangKhuyenMaiDTOHDCheckBillArr = banHangDTO.banHangKhuyenMaiDTOHD;
												if(banHangKhuyenMaiDTOHDCheckBillArr !== undefined && banHangKhuyenMaiDTOHDCheckBillArr !== null && banHangKhuyenMaiDTOHDCheckBillArr.length > 0){
													for(var b = 0;b<banHangKhuyenMaiDTOHDCheckBillArr.length;b++){
														var banHangKhuyenMaiDTOHDCheck = banHangKhuyenMaiDTOHDCheckBillArr[b];
														if(banHangKhuyenMaiDTOHDCheck.chuongTrinhKhuyenMaiId === chuongTrinhKhuyenMaiSelect.id){
															chonKm = banHangKhuyenMaiDTOHDCheck.chonKm;
															break;
														}
													}
												}
												var banHangKhuyenMaiDTO = {
														chuongTrinhKhuyenMaiId:chuongTrinhKhuyenMaiSelect.id,
														chuongTrinhKhuyenMaiName:chuongTrinhKhuyenMaiSelect.name,
														banHangKhuyenMaiDetailDTOs:banHangKhuyenMaiDetailDTOs,
														tongTienHang:chuongTrinhKhuyenMaiSelect.tongTienHang,
														gioiHanSoLuongKhuyenMai:chuongTrinhKhuyenMaiSelect.gioiHanSoLuongKhuyenMai,
														hinhThucKhuyenMaiDetailCode:chuongTrinhKhuyenMaiSelect.hinhThucKhuyenMaiDetailCode,
														chonKm:chonKm
												};
												banHangKhuyenMaiDTOHD.push(banHangKhuyenMaiDTO);
												chuongTrinhKhuyenMaiSelectAddArr.push(chuongTrinhKhuyenMaiSelect);
											}
											
										}
										//
// break;
										
										
// }
// }
								
							}
							
							
							
						}
					});
// if(size == 1){
//						
//						
//						
// }else if(size > 1){
// var resultCapNhatSanPhamKmHDVaoDonHang =
// utilityLib.capNhatSanPhamKmHDVaoDonHang(banHangDetailDTOBillTemp,banHangDTO);
// var banHangDetailDTOsUpdate =
// resultCapNhatSanPhamKmHDVaoDonHang.banHangDetailDTOsUpdate;
// banHangDTO.banHangDetailDTOs =
// resultCapNhatSanPhamKmHDVaoDonHang.banHangDetailDTOsUpdate;
// km = true;
// }
				}
				banHangDTO.banHangKhuyenMaiDTOHD = banHangKhuyenMaiDTOHD;
				banHangDTO.km = km;
				banHangDTO.chuongTrinhKhuyenMais = chuongTrinhKhuyenMaisMain;
// var chuongTrinhKhuyenMaiSelectAddArr = [];
// if(chuongTrinhKhuyenMaiSelect !== undefined && chuongTrinhKhuyenMaiSelect !==
// null && banHangKhuyenMaiDTOHD !== undefined && banHangKhuyenMaiDTOHD !== null
// && banHangKhuyenMaiDTOHD.length > 0){
// chuongTrinhKhuyenMaiSelectAddArr.push(chuongTrinhKhuyenMaiSelect);
// }
				banHangDTO.chuongTrinhKhuyenMaiSelect = chuongTrinhKhuyenMaiSelectAddArr;
				
				if(HINH_THUC_KM_HOADON_GIAM_GIA === hinhThucKhuyenMaiDetailCodeOne){
					if(discount !== 0 || percentDiscount !== 0){
						banHangDTO.discount = discount;
						banHangDTO.percentDiscount = percentDiscount;
						banHangDTO.typeDiscount = typeDiscountMain;
						banHangDTO.totalDiscount = discount;
					}
				}
				// cộng tiền sản phẩm khuyến mãi vào trong đơn hàng
				
				
		  		return {banHangDTO};
		  	}
		  	
		  	$scope.openDialogChuongTrinhKmHD = function(banHangDTO){
				$('#dialogChuongTrinhKmHD').modal('show'); // Show the modal
				var indexTab = findIndexTab();
				var banHangDTO = $scope.tabs[indexTab].banHangDTO;
				var banHangKhuyenMaiDTOHDArr = banHangDTO.banHangKhuyenMaiDTOHD;
				if(banHangKhuyenMaiDTOHDArr !== undefined && banHangKhuyenMaiDTOHDArr !== null && banHangKhuyenMaiDTOHDArr.length > 0){
					for(var a = 0; a < banHangKhuyenMaiDTOHDArr.length;a++){
						var banHangKhuyenMaiDTOHD = banHangKhuyenMaiDTOHDArr[a];
						for (var i = 0; i < banHangDTO.chuongTrinhKhuyenMais.length; i++) {
							if(banHangKhuyenMaiDTOHD !== undefined && banHangKhuyenMaiDTOHD !== null){
								var chuongTrinhKhuyenMaiId = banHangKhuyenMaiDTOHD.chuongTrinhKhuyenMaiId;
								if(chuongTrinhKhuyenMaiId === banHangDTO.chuongTrinhKhuyenMais[i].id){
									banHangDTO.chuongTrinhKhuyenMais[i].choose = true;
									var productDTO8sTang = [];
									var banHangKhuyenMaiDetailDTOs = banHangKhuyenMaiDTOHD.banHangKhuyenMaiDetailDTOs;
									if (banHangKhuyenMaiDetailDTOs !== undefined && banHangKhuyenMaiDetailDTOs !== null) {
										for (var j = 0; j < banHangKhuyenMaiDetailDTOs.length; j++) {
											var banHangKhuyenMaiDetailDTO = banHangKhuyenMaiDetailDTOs[j];
											var productDTO63 = banHangKhuyenMaiDetailDTO.productCokieDTO;
											var codekiot = productDTO63.codekiot;
											var name = productDTO63.tenhang;
											var unit = productDTO63.unit;
											var productDTO8 = {
													id:productDTO63.id,
													codekiot:codekiot,
													name:name,
													unit:unit,
													price:banHangKhuyenMaiDetailDTO.price,
													cateId:productDTO63.categoryId,
													path:productDTO63.path,
													inventory:productDTO63.quantity,
													nameView: codekiot + ' - ' + name + ' (' + unit + ') ',
													quantityKm:banHangKhuyenMaiDetailDTO.quantity,
													tongTienHang:banHangKhuyenMaiDetailDTO.tongTienHang,
													typeDiscount:banHangKhuyenMaiDetailDTO.typeDiscount,
													discount:banHangKhuyenMaiDetailDTO.discount,
													percentDiscount:banHangKhuyenMaiDetailDTO.percentDiscount,
													unitPrice:banHangKhuyenMaiDetailDTO.unitPrice,
													total:banHangKhuyenMaiDetailDTO.total,
													chuongTrinhKhuyenMaiDetailId:banHangKhuyenMaiDetailDTO.chuongTrinhKhuyenMaiDetailId
											};
											productDTO8sTang.push(productDTO8);
										}
									}
									banHangDTO.chuongTrinhKhuyenMais[i].productDTO8sTang = productDTO8sTang;
									break;
								}
							}else{
								banHangDTO.chuongTrinhKhuyenMais[i].productDTO8sTang = [];
								banHangDTO.chuongTrinhKhuyenMais[i].choose = false;
							}
						}
					}
				}
				$scope.chuongTrinhKhuyenMailHDs = banHangDTO.chuongTrinhKhuyenMais;
			};
		  	
		  	$scope.updateChooseChuongTrinhHD = function(chuongTrinhKhuyenMai){
				var choose = chuongTrinhKhuyenMai.choose;
				var chuongTrinhKMs = $scope.chuongTrinhKhuyenMailHDs;
				if (choose) {
					/*
					 * @5-6-2024: chị Hạnh yêu cầu được chọn nhiều ctkm trên
					 * khóa đơn, đóng đoạn code bên dưới
					 */
// for (var i = 0; i < chuongTrinhKMs.length; i++) {
// if(chuongTrinhKMs[i].id !== chuongTrinhKhuyenMai.id){
// chuongTrinhKMs[i].choose = false;
// chuongTrinhKMs[i].productDTO8sTang = [];
// }
// }
				} else {
					chuongTrinhKhuyenMai.choose = false;
				}
			};
			var chuongTrinhKhuyenMaiSelectHD = null;
			/* click vào chọn quà khuyến mãi */
			$scope.chonQuaKhuyenMaiHD = function(item){
				$scope.productDTO8ChonHangKhuyenMaisHD = [];
				if (!item.choose) {
					dangerToast('Chưa chọn chương trình khuyến mãi!');
					return;
				}
				var hinhThucKhuyenMaiDetailCode = item.hinhThucKhuyenMaiDetailCode;
				if(HINH_THUC_KM_HOADON_GIAM_GIA === hinhThucKhuyenMaiDetailCode){
					// giảm giá
					// show dialog khuyến mãi giảm giá
				}else{
					// tặng hàng, show dialog danh sách sản phẩm dc tặng
					var chuongTrinhKhuyenMaiId = item.id;
					var chuongTrinhKhuyenMaiDetailIdMain = item.chuongTrinhKhuyenMaiDetailId;
					var chuongTrinhKhuyenMaiDetailDTOsSearch = $scope.chuongTrinhKhuyenMaiDetails;
					var chuongTrinhKhuyenMaiDetails = [];
					for (var i = 0; i < chuongTrinhKhuyenMaiDetailDTOsSearch.length; i++) {
						if (chuongTrinhKhuyenMaiId === chuongTrinhKhuyenMaiDetailDTOsSearch[i].chuongTrinhKhuyenMaiId) {
							var chuongTrinhKhuyenMaiDetailId = chuongTrinhKhuyenMaiDetailDTOsSearch[i].id;
							if(chuongTrinhKhuyenMaiDetailIdMain.includes(',' + chuongTrinhKhuyenMaiDetailId + ',')){
								chuongTrinhKhuyenMaiDetails.push(chuongTrinhKhuyenMaiDetailDTOsSearch[i]);
							}
						}
					}
					var categoryInventorySelect = $scope.categoryInventorySelect;
					for (var i = 0; i < chuongTrinhKhuyenMaiDetails.length; i++) {
						var chuongTrinhKhuyenMaiDetail = chuongTrinhKhuyenMaiDetails[i];
						var quantityTang = chuongTrinhKhuyenMaiDetail.quantityTang;
						var tongTienHang = chuongTrinhKhuyenMaiDetail.tongTienHang;
						
						var hinhThucKhuyenMaiDetailCode = chuongTrinhKhuyenMaiDetail.hinhThucKhuyenMaiDetailCode;
						var typeDiscountMain = chuongTrinhKhuyenMaiDetail.typeDiscount;
						var discountKm = chuongTrinhKhuyenMaiDetail.discount;
						var percentDiscountKm = chuongTrinhKhuyenMaiDetail.percentDiscount;
						
							var productDTO8sTang = JSON.parse(chuongTrinhKhuyenMaiDetail.objectJsonTang);
							var categoryIdStrTang = chuongTrinhKhuyenMaiDetail.categoryIdStrTangAll;
							if (categoryIdStrTang !== undefined && categoryIdStrTang !== null && "" !== categoryIdStrTang) {
								// là nhóm sản phẩm373
								var cateIds = [];
								for (var j = 0; j < productDTO8sTang.length; j++) {
									cateIds.push(productDTO8sTang[j].id);
								}
								var productDTO8sSearch = [];
								// tìm sản phẩm theo cateId
								for (var j = 0; j < $scope.data.length; j++) {
									try {
										var categoryIdSearch = $scope.data[j].categoryId;
										for (var z = 0; z < cateIds.length; z++) {
											if (categoryIdSearch === cateIds[z]) {
												var product = $scope.data[j];
												var inventory = product.quantity;
												var pricePro = 0;
												var unitPricePro = product.giaban;
												var discountPro = product.giaban;
												var percentDiscountPro = 100;
												if(HINH_THUC_KM_HOADON_GIAM_GIA_HANG === hinhThucKhuyenMaiDetailCode){
													if($scope.VND === typeDiscountMain){
														pricePro = unitPricePro - discountKm;
														discountPro = discountKm;
														if(unitPricePro != 0){
															percentDiscountPro = discountKm *100/unitPricePro;
														}
													}else if($scope.PERCENT === typeDiscountMain){
														var priceSub = 0;
														if(percentDiscountKm != 0){
															priceSub = unitPricePro * percentDiscountKm/100;
															percentDiscountPro = percentDiscountKm;
															discountPro = priceSub;
														}
														pricePro = unitPricePro - priceSub;
													}
													
												}
												var totalPro = quantityTang * pricePro;
												var chuongTrinhKhuyenMaiDetailId = chuongTrinhKhuyenMaiDetail.id;
												var productDTO8 = {
														id:product.id,
														codekiot: product.codekiot,
														name: product.tenhang,
														unit:product.unit,
														price:pricePro,
														unitPrice:unitPricePro,
														discount:discountPro,
														percentDiscount:percentDiscountPro,
														total:totalPro,
														nameView: product.codekiot + ' - ' + product.tenhang + ' (' + product.unit + ') ',
														cateId:product.categoryId,
														path:product.path,
														inventory:inventory,
														quantityTang : quantityTang,
														tongTienHang : tongTienHang,
														typeDiscount:typeDiscountMain,
														chuongTrinhKhuyenMaiDetailId:chuongTrinhKhuyenMaiDetailId
												};
												productDTO8sSearch.push(productDTO8);
											}
										}
									} catch (e) {
									}
								}
								for (var j = 0; j < productDTO8sTang.length; j++) {
									// được gán tạm vào biến product bên chương
									// trình
									// khuyến mãi
									var productDTO8 = productDTO8sTang[j];
									var cateId = productDTO8.id;
									for (var z = 0; z < productDTO8sSearch.length; z++) {
										if (cateId === productDTO8sSearch[z].cateId) {
											$scope.productDTO8ChonHangKhuyenMaisHD.push(productDTO8sSearch[z]);
										}
									}
								}
							} else {
								var productIds = [];
								for (var j = 0; j < productDTO8sTang.length; j++) {
									productIds.push(productDTO8sTang[j].id);
								}
								for (var j = 0; j < $scope.data.length; j++) {
									var product = $scope.data[j];
									for (var z = 0; z < productIds.length; z++) {
										if (product.id === productIds[z]) {
											var inventory = product.quantity;
											var pricePro = 0;
											var unitPricePro = product.giaban;
											var discountPro = product.giaban;
											var percentDiscountPro = 100;
											if(HINH_THUC_KM_HOADON_GIAM_GIA_HANG === hinhThucKhuyenMaiDetailCode){
												if($scope.VND === typeDiscountMain){
													pricePro = unitPricePro - discountKm;
													discountPro = discountKm;
													if(unitPricePro != 0){
														percentDiscountPro = discountKm *100/unitPricePro;
													}
												}else if($scope.PERCENT === typeDiscountMain){
													var priceSub = 0;
													if(percentDiscountKm != 0){
														priceSub = unitPricePro * percentDiscountKm/100;
														percentDiscountPro = percentDiscountKm;
														discountPro = priceSub;
													}
													pricePro = unitPricePro - priceSub;
												}
												
											}
											var totalPro = quantityTang * pricePro;
											
											// code old
											/*
											 * try { var inventories =
											 * JSON.parse(product.inventoriesJson);
											 * for (var x = 0; x <
											 * inventories.length; x++) { if
											 * (inventories[x].branchId ===
											 * categoryInventorySelect.branchId) {
											 * inventory =
											 * inventories[x].onHand;
											 * 
											 * price = inventories[x].cost;
											 * 
											 * break; } } } catch (e) { }
											 */
											var chuongTrinhKhuyenMaiDetailId = chuongTrinhKhuyenMaiDetail.id;
											var productDTO8 = {
													id:product.id,
													codekiot: product.codekiot,
													name: product.tenhang,
													unit:product.unit,
													price:pricePro,
													unitPrice:unitPricePro,
													discount:discountPro,
													percentDiscount:percentDiscountPro,
													total:totalPro,
													nameView: product.codekiot + ' - ' + product.tenhang + ' (' + product.unit + ') ',
													cateId:product.categoryId,
													path:product.path,
													inventory:inventory,
													quantityTang : quantityTang,
													tongTienHang : tongTienHang,
													typeDiscount:typeDiscountMain,
													chuongTrinhKhuyenMaiDetailId:chuongTrinhKhuyenMaiDetailId
											};
											$scope.productDTO8ChonHangKhuyenMaisHD.push(productDTO8);
										}
									}
								}
							}
					}
					chuongTrinhKhuyenMaiSelectHD = item;
					$('#dlg_chonhangkhuyenmaihd_sanpham').modal('show'); // Show
																			// the
																// modal dialog
				}
			};
			
			$scope.closeChonHangKhuyenMaiHD = function(action){
				$scope.productDTO8ChonHangKhuyenMaisHD = [];
				chuongTrinhKhuyenMaiSelectHD = null;
				if ('close' === action) {
					$('#dlg_chonhangkhuyenmaihd_sanpham').modal('hide');
				}
			};
			
			$scope.chooseHangKhuyenMaiHD = function(){
				var productDTO8ChonHangKhuyenMaisHD = $scope.productDTO8ChonHangKhuyenMaisHD;
				var productDTO8Choose = [];
				for (var i = 0; i < productDTO8ChonHangKhuyenMaisHD.length; i++) {
					if (productDTO8ChonHangKhuyenMaisHD[i].choose) {
						productDTO8Choose.push(productDTO8ChonHangKhuyenMaisHD[i]);
					}
				}
				if (productDTO8ChonHangKhuyenMaisHD.length > 0 && productDTO8Choose.length == 0) {
					dangerToast('Chưa chọn sản phẩm khuyến mãi!');
					return;
				}
				var indexTab = findIndexTab();
				var banHangDTO = $scope.tabs[indexTab].banHangDTO;
				var banHangDetailDTOs = banHangDTO.banHangDetailDTOs;
				// double quantityMua =
				// banHangDetailDTOChooseKM.getQuantity();
				var productDTO82 = productDTO8Choose[0];
				productDTO82.quantityKm = productDTO82.quantityTang;
				productDTO8Choose[0] = productDTO82;

				chuongTrinhKhuyenMaiSelectHD.productDTO8sTang = productDTO8Choose;
				var id = chuongTrinhKhuyenMaiSelectHD.id;
				var chuongTrinhKhuyenMai = null;
				var chuongTrinhKhuyenMails = $scope.chuongTrinhKhuyenMailHDs;
				for (var i = 0; i < chuongTrinhKhuyenMails.length; i++) {
					if(id === chuongTrinhKhuyenMails[i].id){
						chuongTrinhKhuyenMai = chuongTrinhKhuyenMails[i];
					}
				}
				if (chuongTrinhKhuyenMai != null) {
					var index = chuongTrinhKhuyenMails.indexOf(chuongTrinhKhuyenMai);
					chuongTrinhKhuyenMails[index] = chuongTrinhKhuyenMaiSelectHD;
				}
				$scope.closeChonHangKhuyenMaiHD('close');
			};
			$scope.closeChuongtrinhkhuyenmaiHD = function(action){
				chuongTrinhKhuyenMaiSelectHD = null;
				$scope.productDTO8ChonHangKhuyenMaisHD = [];
				if ('close' === action) {
					$('#dialogChuongTrinhKmHD').modal('hide');
				}
			};
			
			$scope.chooseChuongTrinhKmHD = function(){
				var chuongTrinhKhuyenMails = $scope.chuongTrinhKhuyenMailHDs;
				var chuongTrinhKhuyenMaisChooseArr = [];
				for (var i = 0; i < chuongTrinhKhuyenMails.length; i++) {
					if(chuongTrinhKhuyenMails[i].choose){
						chuongTrinhKhuyenMaisChooseArr.push(chuongTrinhKhuyenMails[i]);
					}
				}
				var indexTab = findIndexTab();
				var banHangDTO = $scope.tabs[indexTab].banHangDTO;
// var banHangKhuyenMaiDTOHD = banHangDTO.banHangKhuyenMaiDTOHD;
				var banHangKhuyenMaiDTOHD = [];
				var banHangKhuyenMaiDetailDTOs = [];
				var banHangKhuyenMaiDTOHDCheckInBillArr = banHangDTO.banHangKhuyenMaiDTOHD;
				/*
				 * @05-06-2024: Chị Hạnh yêu cầu được chọn nhiều chương trình
				 * khuyến mãi
				 */
				if (chuongTrinhKhuyenMaisChooseArr.length === 0) {
					// bỏ các sản phẩm đã chọn khuyến mãi
					for (var i = 0; i < chuongTrinhKhuyenMails.length; i++) {
						chuongTrinhKhuyenMails[i].productDTO8sTang = [];
					}
					
					/*
					 * @17-8-2023 @Hồng Anh Kiot yêu cầu không chọn chương trình
					 * khuyến mãi hóa đơn
					 */
					banHangDTO.banHangKhuyenMaiDTOHD = banHangKhuyenMaiDTOHD;
					banHangDTO.chuongTrinhKhuyenMaiSelect = chuongTrinhKhuyenMaisChooseArr;
					
					// kiểm tra xem có chương trình km giảm giá mua hóa đơn ở
					// bill hay không
					if(banHangKhuyenMaiDTOHDCheckInBillArr !== undefined && banHangKhuyenMaiDTOHDCheckInBillArr !== null && banHangKhuyenMaiDTOHDCheckInBillArr.length > 0){
						for(var a = 0; a < banHangKhuyenMaiDTOHDCheckInBillArr.length; a++){
							var banHangKhuyenMaiDTOHDCheckInBill = banHangKhuyenMaiDTOHDCheckInBillArr[a];
							var hinhThucKhuyenMaiDetailCode = banHangKhuyenMaiDTOHDCheckInBill.hinhThucKhuyenMaiDetailCode;
							if(hinhThucKhuyenMaiDetailCode === HINH_THUC_KM_HOADON_GIAM_GIA_HANG){
								var resultAddBanHangDetailDTOWhenChooseCTKMHD = utilityLib.addBanHangDetailDTOWhenChooseCTKMHD(banHangKhuyenMaiDTOHDCheckInBill,banHangDTO);
								banHangDTO = resultAddBanHangDetailDTOWhenChooseCTKMHD.banHangDTO;
								for (var z = 0; z < banHangDTO.banHangDetailDTOs.length; z++) {
									if(banHangDTO.banHangDetailDTOs[z].productCokieDTO.codekiot === productCodeKiotKm){
										var quantityBanHangKhuyenMaiDetailDTOCheckBill = banHangDTO.banHangDetailDTOs[z].quantity;
										var priceBanHangKhuyenMaiDetailDTOCheckBill = banHangDTO.banHangDetailDTOs[z].price;
										quantityMinCuaSPKmTrongBill = utilityLib.tinhQuantityMinTrongBill(quantityBanHangKhuyenMaiDetailDTOCheckBill
												,priceBanHangKhuyenMaiDetailDTOCheckBill,totalBillTruKm,tongTienHang).quantityMinCuaSPKmTrongBill;
										
										if(quantityBanHangKhuyenMaiDetailDTOCheckBill >= quantityMinCuaSPKmTrongBill ){
											tongTienCuaSPKmTrongBill = quantityMinCuaSPKmTrongBill * priceBanHangKhuyenMaiDetailDTOCheckBill;
										}
										
										break;
									}
								}
								
							}
						}
					}
					
					
					settingBanHangDetailDTOKhuyenMaiHD(banHangDTO);
					
					$scope.closeChuongtrinhkhuyenmaiHD('close');
					
					dangerToast('Không áp dụng chương trình khuyến mãi!');
					return;
				}else{
					if(chuongTrinhKhuyenMaisChooseArr?.length > 0){
						/*
						 * @Kiểm tra xem ctkm có thay đổi hay không, nếu có thay
						 * đổi và có ctkm giảm giá mua hàng không tìm thấy từ
						 * danh sách chọn thì sẽ + thêm vào trong đơn hàng số
						 * lượng đã chọn khuyến mãi trước đó
						 */
						banHangDTO.banHangKhuyenMaiDTOHD.forEach(banHangKhuyenMaiDTOHD=>{
							var chuongTrinhKhuyenMaiId = banHangKhuyenMaiDTOHD.chuongTrinhKhuyenMaiId;
							var hinhThucKhuyenMaiDetailCode = banHangKhuyenMaiDTOHD.hinhThucKhuyenMaiDetailCode;
							
							if(hinhThucKhuyenMaiDetailCode === HINH_THUC_KM_HOADON_GIAM_GIA_HANG){
								var banHangKhuyenMaiDTOHDNotFoud = null;
								chuongTrinhKhuyenMaisChooseArr.forEach(chuongTrinhKhuyenMaiChoose=>{
									if(chuongTrinhKhuyenMaiChoose.id === chuongTrinhKhuyenMaiId){
										banHangKhuyenMaiDTOHDNotFoud = banHangKhuyenMaiDTOHD;
									}
								});
								if(banHangKhuyenMaiDTOHDNotFoud === null){
									var resultAddBanHangDetailDTOWhenChooseCTKMHD = utilityLib.addBanHangDetailDTOWhenChooseCTKMHD(banHangKhuyenMaiDTOHD,banHangDTO);
									banHangDTO = resultAddBanHangDetailDTOWhenChooseCTKMHD.banHangDTO;
								}
							}
							
							
						});
					}
				}
				
				// có nhiều
				var branchId = banHangDTO.categoryInventory.branchId;
				for(var ctkmChoose = 0; ctkmChoose < chuongTrinhKhuyenMaisChooseArr.length; ctkmChoose++){
					var chuongTrinhKhuyenMai = chuongTrinhKhuyenMaisChooseArr[ctkmChoose];
					var chuongTrinhKhuyenMaiId = chuongTrinhKhuyenMai.id;
					var chuongTrinhKhuyenMaiName = chuongTrinhKhuyenMai.name;
					var tongTienHang = chuongTrinhKhuyenMai.tongTienHang;
					var banHangKhuyenMaiDetailDTOs = [];
					var productDTO8Tangs = chuongTrinhKhuyenMai.productDTO8sTang;
					if (productDTO8Tangs == null) {
						dangerToast('Không có dữ liệu sản phẩm khuyến mãi!');
						continue;
					}
					var productDTO6sKM = [];
					for (var i = 0; i < productDTO8Tangs.length; i++) {
						
						try{
							var productDTO8TangsQuantityKm = productDTO8Tangs[i].quantityKm;
							if(productDTO8TangsQuantityKm === undefined || productDTO8TangsQuantityKm === null 
							   || productDTO8TangsQuantityKm === 0){
								dangerToast('Sản phẩm ' + productDTO8Tangs[i].codekiot + ' - ' + productDTO8Tangs[i].name + ' (' + productDTO8Tangs[i].unit + ') có số lượng khuyến mãi = 0' );
								return;
							}
						}catch(ekm){
							
						}
						
						for (var j = 0; j < $scope.data.length; j++) {
							if(productDTO8Tangs[i].id === $scope.data[j].id){
								productDTO6sKM.push($scope.data[j]);
								break;
							}
						}
					}
					if (productDTO6sKM != null && productDTO6sKM.length > 0) {
						for (var i = 0; i < productDTO6sKM.length; i++) {
							var productDTO6 = productDTO6sKM[i];
							var productDTO8 = null
							for (var j = 0; j < productDTO8Tangs.length; j++) {
								if (productDTO8Tangs[j].id === productDTO6.id) {
									productDTO8 = productDTO8Tangs[j];
									break;
								}
							}
							var quantityKM = 0;
							if (productDTO8 != null) {
								var total = 0;
								var pricePro = 0;
								var unitPricePro = productDTO6.giaban;
								var typeDiscount = productDTO8.typeDiscount;
								var discountPro = productDTO6.giaban;
								var percentDiscountPro = 100;
								quantityKM = productDTO8.quantityKm;
								if (typeDiscount !== undefined && typeDiscount !== null) {
									switch (typeDiscount) {
									case $scope.PERCENT:
										percentDiscountPro = productDTO8.percentDiscount;
										discountPro = percentDiscountPro * unitPricePro / 100;
										pricePro = unitPricePro - discountPro;
										break;
									case $scope.VND:
										discountPro = productDTO8.discount;
										if(unitPricePro != 0){
											percentDiscountPro = discountPro * 100/unitPricePro;
										}
										pricePro = unitPricePro - discountPro;
										break;
									}
								}
								// tính lại số lượng khuyến mãi, nếu nó thuộc
								// ctmk giảm giá hàng
								var hinhThucKhuyenMaiDetailCode = chuongTrinhKhuyenMai.hinhThucKhuyenMaiDetailCode;
								if(hinhThucKhuyenMaiDetailCode === HINH_THUC_KM_HOADON_GIAM_GIA_HANG){
									var banHangKhuyenMaiDTOHDHaveNot = true;
									if(banHangKhuyenMaiDTOHDCheckInBillArr !== undefined && banHangKhuyenMaiDTOHDCheckInBillArr !== null && banHangKhuyenMaiDTOHDCheckInBillArr.length > 0){
// banHangKhuyenMaiDTOHDHaveNot = false;
										for(var a = 0; a < banHangDTO.banHangKhuyenMaiDTOHD.length;a++){
											var chuongTrinhKhuyenMaiIdInBill = banHangDTO.banHangKhuyenMaiDTOHD[a].chuongTrinhKhuyenMaiId;
											if(chuongTrinhKhuyenMaiIdInBill === chuongTrinhKhuyenMaiId){
												banHangDTO.banHangKhuyenMaiDTOHD[a].tongTienHang = tongTienHang;
												banHangKhuyenMaiDTOHDHaveNot = false;
											}
											
										}
									}
// if(banHangKhuyenMaiDTOHDCheckInBill !== undefined &&
// banHangKhuyenMaiDTOHDCheckInBill !== null){
// banHangDTO.banHangKhuyenMaiDTOHD.tongTienHang = tongTienHang;
// banHangKhuyenMaiDTOHDHaveNot = false;
// }
									var productCodeKiotKm = productDTO8.codekiot;
									// tìm trong đơn hàng xem có sản phẩm thuộc
									// sp km giảm giá hay không
									var banHangDetailDTOInBill = banHangDTO.banHangDetailDTOs.find(item => productCodeKiotKm === item.productCokieDTO.codekiot);
									if(banHangDetailDTOInBill !== undefined && banHangDetailDTOInBill !== null){
										// tính số lượng nhỏ nhất của sản phẩm
										// km trong đơn hàng cần thiết để đạt
										// khuyến mãi
										var tinhQuantityAndTotalMin = true;
										var productDTO6One = banHangDetailDTOInBill.productCokieDTO;
										var totalBillTruKm = banHangDTO.banHangDetailDTOs.reduce((acc, curr) => {
										    if (curr.productCokieDTO.codekiot !== productCodeKiotKm) {
										        return acc + curr.total;
										    } else {
										        return acc;
										    }
										}, 0);
										var quantityMinCuaSPKmTrongBill = 0;
										var tongTienCuaSPKmTrongBill = 0;
										var quantityProductCokieDTOCheckBillKm = 0;
										if(banHangKhuyenMaiDTOHDHaveNot){
											// đạt được khuyến mãi
											if(totalBillTruKm >= tongTienHang){
												var quantityBanHangDetailDTOInBill = banHangDetailDTOInBill.quantity;
												var quantityUpdate = 0;
												if(quantityBanHangDetailDTOInBill > quantityKM){
													quantityUpdate = quantityBanHangDetailDTOInBill - quantityKM;
												}
												const index = banHangDTO.banHangDetailDTOs.findIndex(bill => bill.productCokieDTO.codekiot === banHangDetailDTOInBill.productCokieDTO.codekiot);
												if(quantityUpdate == 0){
													if (index !== -1) {
														// remove ra khỏi đơn
														// hàng
														banHangDTO.banHangDetailDTOs.splice(index,1);
													}
												}else{
													// cập nhật lại số lượng
													banHangDetailDTOInBill.quantity = quantityUpdate;
													quantityMinCuaSPKmTrongBill = quantityUpdate;
													tongTienCuaSPKmTrongBill = quantityUpdate * banHangDetailDTOInBill.price;
													banHangDetailDTOInBill.total = tongTienCuaSPKmTrongBill;
													// cập nhật lại sản phẩm km
													// trong đơn hàng
													if (index !== -1) {
														banHangDTO.banHangDetailDTOs.splice(index, 1, { ...banHangDTO.banHangDetailDTOs[index], ...banHangDetailDTOInBill });
													}
												}
											}else{
												for (var z = 0; z < banHangDTO.banHangDetailDTOs.length; z++) {
													if(banHangDTO.banHangDetailDTOs[z].productCokieDTO.codekiot === productCodeKiotKm){
														var quantityBanHangKhuyenMaiDetailDTOCheckBill = banHangDTO.banHangDetailDTOs[z].quantity;
														var priceBanHangKhuyenMaiDetailDTOCheckBill = banHangDTO.banHangDetailDTOs[z].price;
														
														quantityMinCuaSPKmTrongBill = utilityLib.tinhQuantityMinTrongBill(quantityBanHangKhuyenMaiDetailDTOCheckBill
																,priceBanHangKhuyenMaiDetailDTOCheckBill,totalBillTruKm,tongTienHang).quantityMinCuaSPKmTrongBill;
														
														if(quantityBanHangKhuyenMaiDetailDTOCheckBill >= quantityMinCuaSPKmTrongBill ){
															tongTienCuaSPKmTrongBill = quantityMinCuaSPKmTrongBill * priceBanHangKhuyenMaiDetailDTOCheckBill;
														}
														
														break;
													}
												}
											}
										}else{
											var resultCaiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill = caiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill(banHangDTO,productDTO6One,totalBillTruKm,
													banHangDetailDTOInBill,tinhQuantityAndTotalMin,chuongTrinhKhuyenMai.id);
											quantityMinCuaSPKmTrongBill = resultCaiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill.quantityMinCuaSPKmTrongBill;
											tongTienCuaSPKmTrongBill = resultCaiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill.tongTienCuaSPKmTrongBill;
											quantityProductCokieDTOCheckBillKm = resultCaiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill.quantityProductCokieDTOCheckBillKm2;
										}
// { quantityMinCuaSPKmTrongBill, tongTienCuaSPKmTrongBill,
// banHangDetailDTOBill}
										var quantityBanHangDetailDTOInBill = banHangDetailDTOInBill.quantity;
										if(quantityProductCokieDTOCheckBillKm < quantityKM){
											if(quantityBanHangDetailDTOInBill > quantityMinCuaSPKmTrongBill){
												var quantityInBillTruQuantityKm = quantityBanHangDetailDTOInBill - quantityMinCuaSPKmTrongBill;
												var quantityInBillUpdate = quantityMinCuaSPKmTrongBill;
												if (quantityInBillTruQuantityKm > quantityKM) {
													quantityInBillUpdate = quantityInBillUpdate + (quantityInBillTruQuantityKm - quantityKM);
												}
												banHangDetailDTOInBill.quantity = quantityInBillUpdate;
												banHangDetailDTOInBill.total = quantityInBillUpdate * banHangDetailDTOInBill.price;
												// cập nhật lại sản phẩm km
												// trong đơn hàng
												const index = banHangDTO.banHangDetailDTOs.findIndex(bill => bill.productCokieDTO.codekiot === banHangDetailDTOInBill.productCokieDTO.codekiot);
												if (index !== -1) {
													banHangDTO.banHangDetailDTOs.splice(index, 1, { ...banHangDTO.banHangDetailDTOs[index], ...banHangDetailDTOInBill });
												}
											}else{
												var quantityInBillUpdate = quantityBanHangDetailDTOInBill - quantityKM;
												
											}
										}
									}
								}
								total = pricePro * quantityKM;
								var banHangDetailKhuyenMaiDTO = {
										productCokieDTO:productDTO6,
										quantity:quantityKM,
										unitPrice:unitPricePro,
										typeDiscount:typeDiscount,
										discount:discountPro,
										percentDiscount:percentDiscountPro,
										price:pricePro,
										total:total,
										chuongTrinhKhuyenMaiId:chuongTrinhKhuyenMaiId,
										chuongTrinhKhuyenMaiName:chuongTrinhKhuyenMaiName,
										tongTienHang:tongTienHang,
										chuongTrinhKhuyenMaiDetailId:productDTO8.chuongTrinhKhuyenMaiDetailId
								};
								banHangKhuyenMaiDetailDTOs.push(banHangDetailKhuyenMaiDTO);
							}
						}
					}
					if (banHangKhuyenMaiDetailDTOs !== null && banHangKhuyenMaiDetailDTOs.length > 0) {
						// đánh dấu là khuyến mãi được chọn, và sẽ không bị mất
						// đi (chonKm)
						var banHangKhuyenMaiDTO = {
								chuongTrinhKhuyenMaiId:chuongTrinhKhuyenMai.id,
								chuongTrinhKhuyenMaiName:chuongTrinhKhuyenMai.name,
								banHangKhuyenMaiDetailDTOs:banHangKhuyenMaiDetailDTOs,
								tongTienHang:tongTienHang,
								gioiHanSoLuongKhuyenMai:chuongTrinhKhuyenMai.gioiHanSoLuongKhuyenMai,
								hinhThucKhuyenMaiDetailCode:chuongTrinhKhuyenMai.hinhThucKhuyenMaiDetailCode,
								chonKm:true
						};
						
						banHangKhuyenMaiDTOHD.push(banHangKhuyenMaiDTO);
					}
				}
				
				banHangDTO.banHangKhuyenMaiDTOHD = banHangKhuyenMaiDTOHD;
				banHangDTO.chuongTrinhKhuyenMaiSelect = chuongTrinhKhuyenMaisChooseArr;
				settingBanHangDetailDTOKhuyenMaiHD(banHangDTO);
				$scope.closeChuongtrinhkhuyenmaiHD('close');
			};
			
			function settingBanHangDetailDTOKhuyenMaiHD(banHangDTO){
				var banHangDetailDTOs = banHangDTO.banHangDetailDTOs;
				// tính lại tổng bill
				var resultTinhToanTienBill = tinhToanTienBill(banHangDetailDTOs);
				var totalP = resultTinhToanTienBill.total;
				var totalQuantity = resultTinhToanTienBill.totalQuantity;
				
// for (var i = 0; i < banHangDetailDTOs.length; i++) {
// var banHangDetailDTO = banHangDetailDTOs[i];
// totalQuantity += banHangDetailDTO.quantity;
// totalP += banHangDetailDTO.total;
// //tính chiết khấu hddt
// if(tuDongChuyenHoaDon){
// var productCokieDTO = banHangDetailDTO.productCokieDTO;
// if(productCokieDTO.giam20){
// var total1 = totalDetail*0.01;
// var total20 = total1 * 0.2;
// tongTienChietKhauSP += total20;
// }
// }
//					
// // tính tiền của sản phẩm khuyến mãi
// var banHangKhuyenMaiDTOs = banHangDetailDTO.banHangKhuyenMaiDTOs;
// if (banHangKhuyenMaiDTOs != null && banHangKhuyenMaiDTOs.length > 0) {
// for (var j = 0; j < banHangKhuyenMaiDTOs.length; j++) {
// var banHangKhuyenMaiDTO = banHangKhuyenMaiDTOs[j];
// var banHangKhuyenMaiDetailDTOs = banHangKhuyenMaiDTO
// .banHangKhuyenMaiDetailDTOs;
// if (banHangKhuyenMaiDetailDTOs != null && banHangKhuyenMaiDetailDTOs.length >
// 0) {
// for (var z = 0; z < banHangKhuyenMaiDetailDTOs.length; z++) {
// var banHangKhuyenMaiDetailDTO = banHangKhuyenMaiDetailDTOs[z];
// totalQuantity += banHangKhuyenMaiDetailDTO.quantity;
// var totalDetailKm = banHangKhuyenMaiDetailDTO.total;
// totalP += totalDetailKm;
// //tính chiết khấu hddt
// if(tuDongChuyenHoaDon){
// var productCokieDTOKm = banHangKhuyenMaiDetailDTO.productCokieDTO;
// if(productCokieDTOKm.giam20){
// var total1Km = totalDetailKm*0.01;
// var total20Km = total1Km * 0.2;
// tongTienChietKhauSP += total20Km;
// }
// }
// }
// }
// }
// }
// }
				try {
					var resultTinhToanTienKmHDTrongBill = utilityLib.tinhToanTienKmHDTrongBill(banHangDTO);
					var tongTienKhuyenMaiHD = resultTinhToanTienKmHDTrongBill.tongTienKhuyenMaiHD;
					var tongSoLuongKhuyenMaiHD = resultTinhToanTienKmHDTrongBill.tongSoLuongKhuyenMaiHD;
					totalP = totalP + tongTienKhuyenMaiHD;
					totalQuantity = totalQuantity + tongSoLuongKhuyenMaiHD;
				} catch (e) {
				}
				var indexTab = findIndexTab();
				var tabUpdate = $scope.tabs[indexTab];
				
				// cài đặt thông tin giảm giá, cần trả, tiền thừa của hóa đơn
				var resultCaiDatThongTinGiamGiaCanTraTienThua = caiDatThongTinGiamGiaCanTraTienThua(banHangDTO,totalP,totalQuantity
						,resultTinhToanTienBill.tongTienChietKhauSP);
				tabUpdate.banHangDTO = resultCaiDatThongTinGiamGiaCanTraTienThua.banHangDTO;
				
				$scope.tabs[indexTab] = tabUpdate;
			  	try {
					settingCookie($scope.tabs);
				} catch ( e) {
				}
//				gửi sang màn hình phụ
				sendBroadcast(tabUpdate.banHangDTO);
		  	}
		  	
		  	function sortDefaut(banHangDetailDTOs){
		  		banHangDetailDTOs.sort(function(a, b) {
		  		      return b.stt - a.stt;
		  		    });
		  		return banHangDetailDTOs;
		  	}
		  	async function settingBanHangDetailDTO(banHangDTO){
		  		await updateBanHangDTOByTab(banHangDTO);
			  	try {
					settingCookie($scope.tabs);
				} catch ( e) {
				}
		  	}
		  	function settingBanHangDetailDTOByDetail(banHangDetailDTOSelect){
		  		var indexTab = findIndexTab();
				var banHangDTO = $scope.tabs[indexTab].banHangDTO;
				var banHangDetailDTOs = banHangDTO.banHangDetailDTOs;
				for (var i = 0; i < banHangDetailDTOs.length; i++) {
					if(banHangDetailDTOSelect.productCokieDTO.codekiot === banHangDetailDTOs[i].productCokieDTO.codekiot){
						banHangDetailDTOs[i] = banHangDetailDTOSelect;
						break;
					}
				}
				banHangDTO.banHangDetailDTOs = banHangDetailDTOs;
				settingChuongTrinhKhuyenMais(banHangDetailDTOs, banHangDetailDTOSelect);
				settingBanHangDetailDTO(banHangDTO);
			}
		  	function findDanhSachLoaiThanhToanDTO(code){
		  		var danhSachLoaiThanhToanDTOs = [];
		  		/* tìm trong indexdb với loại tienmat */
		  		/* var danhSachLoaiThanhToanDTO = ; */
		  		var loaiThanhToans = $scope.loaiThanhToans;
		  		for (var i = 0; i < loaiThanhToans.length; i++) {
		  			if(code === loaiThanhToans[i].code){
		  				var danhSachLoaiThanhToanDTO = {
		  					loaiThanhToan : loaiThanhToans[i]
		  				}
		  				danhSachLoaiThanhToanDTOs.push(danhSachLoaiThanhToanDTO);
		  				break;
		  			}
		  		}
		  		return danhSachLoaiThanhToanDTOs;
		  	}
		  	function findLoaiThanhToanNames(danhSachLoaiThanhToanDTOs){
		  		var names = "";
		  		for (var i = 0; i < danhSachLoaiThanhToanDTOs.length; i++) {
					var nameTemp = danhSachLoaiThanhToanDTOs[i].loaiThanhToan.name;
					if (!names.includes(nameTemp)) {
						names = names + nameTemp
						if (i < danhSachLoaiThanhToanDTOs.length - 1) {
							names = names + ", ";
						}
					}
				}
		  		return names;
		  	}
		  	function findLoaiThanhToanCodes(danhSachLoaiThanhToanDTOs){
		  		var codes = "";
		  		for (var i = 0; i < danhSachLoaiThanhToanDTOs.length; i++) {
					var codeTemp = danhSachLoaiThanhToanDTOs[i].loaiThanhToan.code;
					if (!codes.includes(codeTemp)) {
						codes = codes + codeTemp
						if (i < danhSachLoaiThanhToanDTOs.length - 1) {
							codes = codes + ", ";
						}
					}
				}
		  		return codes;
		  	}
		  	function convertViToEn(data){
		  		 var normalizedData = data;
		  		 try {
		  			normalizedData = data.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
				} catch (e) {
				}
		  		 return normalizedData;
		  	}
		  	function findIndexTab(){
		  		var index = 0;
		  		try {
		  			var indexTab = findIndexTab();
		  			for (var i = 0; i < $scope.tabs.length; i++) {
						if ($scope.tabs[i].stt === $scope.activeTab) {
							index = i;
							break;
						}
					}
				} catch (e) {
				}
		  		return index;
		  	}
		  	function banHangDetailDTOAdd(item){
		  		var index = findIndexTab();
		  		var tabUpdate = $scope.tabs[index];
		  		
			  	var banHangDTO = tabUpdate.banHangDTO;
			  	banHangDTO.date = new Date();
			  	var banHangDetailDTOs = banHangDTO.banHangDetailDTOs;
			  	var sttMax = 0;
			  	if (banHangDetailDTOs == null) {
					banHangDetailDTOs = [];
				} else {
					if(banHangDetailDTOs.length > 0){
						sttMax = banHangDetailDTOs[0].stt;
					}
					// lấy ra số tt lớn nhất
				}
			  	sttMax = sttMax + 1;
				var quantity = 1;
				var productCodeSearchTemp = document.getElementById('autoComplete_product').value;
				var productCodeSearch = productCodeSearchTemp;
				if ($scope.canDienTu) {
					/*
					 * @Phân tách mã vạch cân điện tử, Mã hàng là 7 số đầu,
					 * 2900235008957
					 */
					var codeKiotShow = productCodeSearchTemp;
					var length = codeKiotShow.length;
					var codekiotMaVach = null;
					try {
						// @6 ở đây là tổng số kg được tính từ cuối mã vạch
						var codekiotLength = length - 6;
						codekiotMaVach = codeKiotShow.substring(0,codekiotLength);
						var soKgStr = codeKiotShow.substring(codekiotLength, length);
						// cắt tiếp số kg
						var soKgPhanTruocStr = soKgStr.substring(0, 2);
						var soKgPhanSauStr = soKgStr.substring(2, soKgStr.length);
						quantity = Number(soKgPhanTruocStr + "." + soKgPhanSauStr);
					} catch (e) {
					}
					if(item.codekiot !== codekiotMaVach || isNaN(quantity)){
						utilityLib.dialogErrMsg('Sản phẩm không đúng. Bạn đang mở quét mã vạch cân điện tử. Vui lòng kiểm tra lại. ');
						return;
					}
				}
				// kiểm tra xem sản phẩm được thêm có trong đơn hàng hay chưa
				var banHangDetailDTOMain = null;
				var check = false;
				for (var i = 0; i < banHangDetailDTOs.length; i++) {
					var banHangDetailDTO = banHangDetailDTOs[i];
					var productDTO6 = banHangDetailDTO.productCokieDTO;
					if (item.codekiot == productDTO6.codekiot) {
						var quantityNow = banHangDetailDTO.quantity + quantity;
						if ($scope.tabIndexChild == 2) {
							if (quantityNow > banHangDetailDTO.quantityDHTraHang) {
								break;
							}
						}
						checkTonKhoErr(quantityNow, productDTO6);
						banHangDetailDTO.quantity = quantityNow;
						banHangDetailDTO.total = roundCus(banHangDetailDTO.quantity * banHangDetailDTO.price,0);
						banHangDetailDTO.stt = sttMax;
						banHangDetailDTOMain = banHangDetailDTO;
						check = true;
						break;
					}
		        }
				if (!check) {
					if ($scope.tabIndexChild == 2) {
						return;
					}
					checkTonKhoErr(quantity, item);
					// kiểm tra có chọn bảng giá tìm chi tiết bảng giá
					var priceBookDTOSelectString = banHangDTO.pricebookDTO;
					var giaBan = item.giaban;
					if (priceBookDTOSelectString != null) {
						var productCodekiot = item.codekiot;
						if (priceBookDTOSelectString !== undefined && priceBookDTOSelectString !== null && '' !== priceBookDTOSelectString) {
							var  priceBookDTOSelect = null;
	    					try {
	    						priceBookDTOSelect = JSON.parse(priceBookDTOSelectString);
							} catch (e) {
								priceBookDTOSelect = priceBookDTOSelectString;
							}
	    					var priceBookID = priceBookDTOSelect.id;
	    					// tìm priceBookdetail
	    					var priceBookDetailSelect = null;
	    					priceBookDetailsSearch.filter(function(option) {
    						try {
	    							if (option.pricebook_id === priceBookID && productCodekiot === option.productCode) {
	    								giaBan = option.price;
	    								priceBookDetailSelect = option;
	    							}
    							} catch (e) {
    							}
    						});
	    					if(priceBookDetailSelect === null){
	    						infoProductDTOKhongThuocBangGia.productCokieDTO = item;
	    						infoProductDTOKhongThuocBangGia.quantity = quantity;
	    						infoProductDTOKhongThuocBangGia.giaBan = giaBan;
	    						infoProductDTOKhongThuocBangGia.sttMax = sttMax;
	    						
	    						var msg = "Sản phẩm <p style='font-weight: bold;display: inline;'>"+ item.codekiot + " " + item.tenhang + " (" + item.unit+") "
	    						+"</p> vừa lựa chọn <p style='font-weight: bold;color:red;display: inline;'> không thuộc bảng giá " + priceBookDTOSelect.name 
	    						+"</p>. Bạn có muốn thêm vào đơn hàng?";
	    						utilityLib.dialogKhongThuocBangGiaMsg(msg);
	    						return;
	    					}
	    				}
						/*
						 * List<PriceBoookDetailDTO> priceBoookDetailDTOs =
						 * priceBoookDetailService.findPriceBoookDetailDTOs(
						 * pricebookDTO.getId(), productCodes); if
						 * (priceBoookDetailDTOs != null &&
						 * !priceBoookDetailDTOs.isEmpty()) {
						 * productCokieDTOAddOrder.setGiaban(priceBoookDetailDTOs.get(0).getPrice()); }
						 */
					}
// var banHangDetailDTO = {
// id : 0,
// productCokieDTO: item,
// quantity:quantity,
// unitPrice:giaBan,
// discount:0,
// percentDiscount:0,
// price:giaBan,
// total: roundCus(quantity * giaBan,0),
// typeDiscount:$scope.VND,
// quantityDHTraHang:0,
// stt:sttMax,
// km:false,
// kmNhomHang:false,
// categoryIdMuaAlls:[],
// productCodekiotStrMuaMain:null
// }
					var banHangDetailDTO = settingBanHangDetailDTOByProductDTO(item,quantity,giaBan,sttMax);
					banHangDetailDTO.soLuongOrGiaFail = false;
					banHangDetailDTOMain = banHangDetailDTO;
					banHangDetailDTOs.push(banHangDetailDTO);
				}
				// cập nhật lại các thông tin khuyến mãi, giảm giá,...
				capNhatThongTinDonHang(banHangDetailDTOs,banHangDetailDTOMain,banHangDTO,item);
				
		  	}
		  	
		  	function findQuantityMua(chuongTrinhKhuyenMaiDetailDTO2, banHangDetailDTOs){
		  		var quantityMua = 0;
				// kiểm tra xem thuộc loại khuyến mãi nào: sản phẩm,
				// nhóm
				// hàng
				var typeMua = chuongTrinhKhuyenMaiDetailDTO2.loaiKMMua;
				var productCodekiotStrMua = chuongTrinhKhuyenMaiDetailDTO2.productCodekiotStrMua;
				var categoryStrIdMuaAll = chuongTrinhKhuyenMaiDetailDTO2.categoryIdStrMuaAll;
				if('HD-MUAHANG-NHOMHANG-TANGHANG' === chuongTrinhKhuyenMaiDetailDTO2.hinhThucKhuyenMaiDetailCode){
					if(utilityLib.checkDataExists(productCodekiotStrMua)){
						typeMua = $scope.TYPE_SAN_PHAM_MUA;
					}else if(utilityLib.checkDataExists(categoryStrIdMuaAll)){
						typeMua = 'nhomHangMua';
					}
				}
				switch (typeMua) {
				case $scope.TYPE_SAN_PHAM_MUA:
					var banHangDetailDTOs2 = [];
					for (var i = 0; i < banHangDetailDTOs.length; i++) {
						var banHangDetailDTO = banHangDetailDTOs[i];
						if (productCodekiotStrMua !== undefined && productCodekiotStrMua.includes(',' + banHangDetailDTO.productCokieDTO.codekiot)) {
							banHangDetailDTOs2.push(banHangDetailDTO);
							quantityMua += banHangDetailDTO.quantity;
						}
					}
					break;
				default:
					if (categoryStrIdMuaAll != null) {
						// tìm số lượng mua của tất cả các sản phẩm thuộc
						// nhóm hàng mua
						var categoryIdMuaArr = categoryStrIdMuaAll.split(",");
						for (var i = 0; i < categoryIdMuaArr.length; i++) {
							var idStr = categoryIdMuaArr[i];
							var categoryId = parseInt(idStr.trim());
							for (var j = 0; j < banHangDetailDTOs.length; j++) {
								var banHangDetailDTO = banHangDetailDTOs[j];
								if (categoryId === banHangDetailDTO.productCokieDTO.categoryId) {
									quantityMua += banHangDetailDTO.quantity;
								}
							}
						}
					}
					break;
				}
				return quantityMua;
		  	}
		  	
		  	function settingChuongTrinhKhuyenMais(banHangDetailDTOs, banHangDetailDTOMain){
		  		var km = false;
				var kmNhomHang = false;
				var categoryIdMua = banHangDetailDTOMain.productCokieDTO.categoryId;
				var codeKiotMua = banHangDetailDTOMain.productCokieDTO.codekiot;
				// kiểm tra xem sản phẩm có được khuyến mãi hay không
				
				var chuongTrinhKhuyenMaiDetailDTOsMain = $scope.chuongTrinhKhuyenMaiDetails;
				
				// lấy đối tượng khách hàng
				var chuongTrinhKhuyenMai = new ChuongTrinhKhuyenMai();
				var resultchuongTrinhKhuyenMaiDetailDTOs = chuongTrinhKhuyenMai.searchChuongTrinhKhuyenMaiHangHoa(chuongTrinhKhuyenMaiDetailDTOsMain, codeKiotMua, categoryIdMua);
				var chuongTrinhKhuyenMaiDetailDTOs = resultchuongTrinhKhuyenMaiDetailDTOs.chuongTrinhKhuyenMaiDetailDTOs;
				
				var quantitySanPhamTachSLKM = 0;
				if(utilityLib.checkDataExists(banHangDetailDTOMain.quantitySanPhamTachSLKM)){
					quantitySanPhamTachSLKM = banHangDetailDTOMain.quantitySanPhamTachSLKM;
				}
				if(chuongTrinhKhuyenMaiDetailDTOs.length > 0){
					var typeSanPhamMua = $scope.TYPE_SAN_PHAM_MUA;
					var chuongTrinhKhuyenMaiDetailDTOsTotal = [];
					for (var i = 0; i < chuongTrinhKhuyenMaiDetailDTOs.length; i++) {
						var chuongTrinhKhuyenMaiDetailDTO2 = chuongTrinhKhuyenMaiDetailDTOs[i];
						var id = chuongTrinhKhuyenMaiDetailDTO2.id;
						// kiểm tra xem có tổng cộng bao nhiêu chương trình
						// khuyến
						// mãi
						// boolean hangTangKhongNhanSoLuong =
						// chuongTrinhKhuyenMaiDetailDTO2.isHangTangKhongNhanSoLuong();

						var banHangKhuyenMaiDTO = {
							chuongTrinhKhuyenMaiId:chuongTrinhKhuyenMaiDetailDTO2.chuongTrinhKhuyenMaiId,
							chuongTrinhKhuyenMaiName:chuongTrinhKhuyenMaiDetailDTO2.chuongTrinhKhuyenMaiName,
							loaiKM:chuongTrinhKhuyenMaiDetailDTO2.loaiKMMua
						};
						var quantityMua = findQuantityMua(chuongTrinhKhuyenMaiDetailDTO2, banHangDetailDTOs)+ quantitySanPhamTachSLKM;
						var loaiKMTang = chuongTrinhKhuyenMaiDetailDTO2.loaiKMTang;
						var soLuongMuaDTO = null;
						if (loaiKMTang === $scope.LOAI_GIAM_GIA_THEO_SO_LUONG || loaiKMTang === LOAI_GIAM_GIA_THEO_SO_LUONG_CO_DINH) {
							var soLuongJson = chuongTrinhKhuyenMaiDetailDTO2.soLuongMuaDTOJson;
							if (soLuongJson != null && soLuongJson !== undefined) {
								var soLuongMuaDTOsArr = JSON.parse(soLuongJson);
								var soLuongMaxTemp = 0;
								for (var j = 0; j < soLuongMuaDTOsArr.length; j++) {
									var soLuongMuaDTO2 = soLuongMuaDTOsArr[j];
									var soLuongKhuyenMai = soLuongMuaDTO2.soLuong;
									if (quantityMua >= soLuongKhuyenMai) {
										if (soLuongMaxTemp < soLuongKhuyenMai) {
											soLuongMaxTemp = soLuongKhuyenMai;
											soLuongMuaDTO = soLuongMuaDTO2;
										}
									}
								}
							}
						}
							
							if (soLuongMuaDTO != null) {
								quantityMua = quantityMua + quantitySanPhamTachSLKM;
								chuongTrinhKhuyenMaiDetailDTOsTotal.push(chuongTrinhKhuyenMaiDetailDTO2);
							}
							// kiểm tra xem là khu
							var quantityMuaKM = chuongTrinhKhuyenMaiDetailDTO2.quantityMua;
							if (quantityMuaKM <= quantityMua) {
								// kiểm tra hàng khuyến mãi còn hay không
								if ($scope.LOAI_KM_TANG_VOUCHER !== loaiKMTang) {
									var productIdTangStr = chuongTrinhKhuyenMaiDetailDTO2.productIdStrTang;
									if (productIdTangStr != null && productIdTangStr !== '') {
										chuongTrinhKhuyenMaiDetailDTOsTotal.push(chuongTrinhKhuyenMaiDetailDTO2);
									} else {
										// nhóm hàng
										var categoryIdStrTangAll = chuongTrinhKhuyenMaiDetailDTO2.categoryIdStrTangAll;
										if (categoryIdStrTangAll != null) {
											chuongTrinhKhuyenMaiDetailDTOsTotal.push(chuongTrinhKhuyenMaiDetailDTO2);
										}
									}
								} else {
									// là voucher
								}
							}
					}
						var banHangKhuyenMaiDTOs = [];
						var banHangKhuyenMaiDTO = null;
						var banHangKhuyenMaiDetailDTOs = [];
						var soLuongMuaDTO = null;
						var size = chuongTrinhKhuyenMaiDetailDTOsTotal.length;
						// List<Long> categoryIdTangAlls = null;
						var categoryIdMuaAlls = null;
						var productCodekiotStrMuaMain = null;
						var quantityKM = 0;
						var chuongTrinhKhuyenMaiDetailDTO = null;
						if (size > 0) {
							if (size == 1) {
								chuongTrinhKhuyenMaiDetailDTO = chuongTrinhKhuyenMaiDetailDTOsTotal[0];
								var id = chuongTrinhKhuyenMaiDetailDTO.id;
								banHangKhuyenMaiDTO = {
										chuongTrinhKhuyenMaiId:chuongTrinhKhuyenMaiDetailDTO.chuongTrinhKhuyenMaiId,
										chuongTrinhKhuyenMaiName:chuongTrinhKhuyenMaiDetailDTO.chuongTrinhKhuyenMaiName,
										loaiKM:chuongTrinhKhuyenMaiDetailDTO.loaiKMMua
								};
								// hiển thị theo 1 chương trình khuyến mãi
								var quantityMua = findQuantityMua(chuongTrinhKhuyenMaiDetailDTO, banHangDetailDTOs)+ quantitySanPhamTachSLKM;
								// kiểm tra xem thuộc loại khuyến mãi nào: sản
								// phẩm,
								// nhóm
								// hàng
								var typeMua = chuongTrinhKhuyenMaiDetailDTO.loaiKMMua;
								switch (typeMua) {
								case typeSanPhamMua:
									var productCodekiotStrMua = chuongTrinhKhuyenMaiDetailDTO.productCodekiotStrMua;
									productCodekiotStrMuaMain = productCodekiotStrMua;
									break;
								default:
									var categoryStrIdMuaAll = chuongTrinhKhuyenMaiDetailDTO.categoryIdStrMuaAll;
									if (categoryStrIdMuaAll != null) {
										// tìm số lượng mua của tất cả các sản
										// phẩm
										// thuộc
										// nhóm hàng mua
										var categoryIdMuaArr = categoryStrIdMuaAll.split(",");
										categoryIdMuaAlls = [];
										for (var i = 0; i < categoryIdMuaArr.length; i++) {
											var idStr = categoryIdMuaArr[i];
											if ("" !== idStr) {
												var categoryId = parseInt(idStr.trim());
												categoryIdMuaAlls.push(categoryId);
											}
										}
									}
									break;
								}
								var loaiKMTang = chuongTrinhKhuyenMaiDetailDTO.loaiKMTang;
								if (loaiKMTang === $scope.LOAI_GIAM_GIA_THEO_SO_LUONG || loaiKMTang === LOAI_GIAM_GIA_THEO_SO_LUONG_CO_DINH) {
									var soLuongJson = chuongTrinhKhuyenMaiDetailDTO.soLuongMuaDTOJson;
									if (soLuongJson != null && soLuongJson !== undefined) {
										var soLuongMuaDTOsArr = JSON.parse(soLuongJson);
										var soLuongMaxTemp = 0;
										for (var i = 0; i < soLuongMuaDTOsArr.length; i++) {
											var soLuongMuaDTO2 = soLuongMuaDTOsArr[i];
											var soLuongKhuyenMai = soLuongMuaDTO2.soLuong;
											if (quantityMua >= soLuongKhuyenMai) {
												if (soLuongMaxTemp < soLuongKhuyenMai) {
													soLuongMaxTemp = soLuongKhuyenMai;
													soLuongMuaDTO = soLuongMuaDTO2;
												}
											}
										}
									}
								}
								if (soLuongMuaDTO != null) {
									banHangKhuyenMaiDTO.banHangKhuyenMaiDetailDTOs = banHangKhuyenMaiDetailDTOs;
									banHangKhuyenMaiDTOs.push(banHangKhuyenMaiDTO);
									km = true;
								} else {
									// kiểm tra xem là khu
									var quantityMuaKM = chuongTrinhKhuyenMaiDetailDTO.quantityMua;
									if (quantityMuaKM <= quantityMua) {
										// kiểm tra xem có nhân theo số lượng
										// mua không
										quantityKM = chuongTrinhKhuyenMaiDetailDTO.quantityTang;
										var hangTangKhongNhanSoLuong = chuongTrinhKhuyenMaiDetailDTO
												.hangTangKhongNhanSoLuong;
										if (!hangTangKhongNhanSoLuong) {
											var phanDu = quantityMua / quantityMuaKM;
											var phanNguyen = parseInt(phanDu);
											if (phanNguyen > 1) {
												// phanNguyen = phanNguyen - 1;
												quantityKM = phanNguyen * quantityKM;
											}
										}
										// kiểm tra hàng khuyến mãi còn hay
										// không
										if ($scope.LOAI_KM_TANG_VOUCHER !== loaiKMTang) {
											var productDTO6sKM = [];
											var productIdTangStr = chuongTrinhKhuyenMaiDetailDTO.productIdStrTang;
											if (productIdTangStr != null) {
												var productIdTangs = [];
												var productIdTangArr = productIdTangStr.split(",");
												for (var i = 0; i < productIdTangArr.length; i++) {
													var productIdTang = parseInt(productIdTangArr[i]);
													if (isNaN(productIdTang) === false) {
														productIdTangs.push(productIdTang);
													}
												}
												
												// tìm sản phẩm dựa vào
												// sanPhamId khuyến mãi
												var productArray = $scope.data;
												productArray.forEach(function(option) {
											    	 var id = option.id;
											    	 productIdTangs.forEach(function(optionIdTang) {
											    		  if (id === optionIdTang) {
													    	  productDTO6sKM.push(option);
													      }
											    	 });
												});
												
												var productCokieDTOMinPrice = null;
												if (productDTO6sKM.length == 1) {
													productCokieDTOMinPrice = productDTO6sKM[0];
												}else{
													if(chuongTrinhKhuyenMaiDetailDTO.kmSanPhamCoGiaTriThapNhat){
														productDTO6sKM.forEach(function(option) {
															var productId = option.id;
															banHangDetailDTOs.forEach(function(optionInvoiceDetail) {
																var productDTO6 = optionInvoiceDetail.productCokieDTO;
																if (productId === productDTO6.id) {
																	// bắt đầu
																	// tìm
																	if(productCokieDTOMinPrice === null){
																		productCokieDTOMinPrice = productDTO6;
																	}else{
																		var priceMin = productCokieDTOMinPrice.giaban;
																		var priceProductCungNhomKM = productDTO6.giaban;
																		if(priceMin > priceProductCungNhomKM){
																			productCokieDTOMinPrice = productDTO6;
																		}
																	}
																}
															});
														});
													}
												}
												if(productCokieDTOMinPrice !== null){
													var banHangDetailKhuyenMaiDTO = settingBanHangKhuyenMaiDetailDTO(
															productCokieDTOMinPrice, quantityKM, chuongTrinhKhuyenMaiDetailDTO);
													banHangKhuyenMaiDetailDTOs.push(banHangDetailKhuyenMaiDTO);
												}else{
													// có nhiều chương trình
													// khuyến mãi
													km = true;
												}
												/*
												 * if (productIdTangs.length ==
												 * 1) { for (var i = 0; i <
												 * productDTO6sKM.length; i++) {
												 * var productDTO6 =
												 * productDTO6sKM[i];
												 * 
												 * tạm thời đóng lại, để rà soát
												 * tồn kho sau // if (quantityKM <=
												 * productDTO6.quantity) { var
												 * banHangDetailKhuyenMaiDTO =
												 * settingBanHangKhuyenMaiDetailDTO(
												 * productDTO6, quantityKM,
												 * chuongTrinhKhuyenMaiDetailDTO);
												 * banHangKhuyenMaiDetailDTOs.push(banHangDetailKhuyenMaiDTO); // } } }
												 * else { // có nhiều chương
												 * trình // khuyến mãi km =
												 * true; }
												 */
											} else {
												// nhóm hàng tặng
												var categoryStrIdTangAll = chuongTrinhKhuyenMaiDetailDTO
														.categoryIdStrTangAll;
												if (categoryStrIdTangAll != null) {
													var categoryIdTangArr = categoryStrIdTangAll.split(",");
													var categoryIdTangAlls = [];
													for (var i = 0; i < categoryIdTangArr.length; i++) {
														var idStr = categoryIdTangArr[i];
														if ("" !== idStr) {
															var categoryId = parseInt(idStr.trim());
															categoryIdTangAlls.push(categoryId);
														}
													}
													kmNhomHang = true;
													var productDTO6sSearch = [];
													var productArray = $scope.data;
													productArray.filter(function(option) {
														for (var i = 0; i < categoryIdTangAlls.length; i++) {
															try {
																var categoryId = categoryIdTangAlls[i];
																if(categoryId === option.categoryId){
																	productDTO6sSearch.push(option);
																}
															} catch (e) {
															}
														}
													});
													// tìm category tặng
													if (productDTO6sSearch.length == 1) {
														var productDTO6 = productDTO6sSearch[0];
														var banHangDetailKhuyenMaiDTO = settingBanHangKhuyenMaiDetailDTO(
																productDTO6, quantityKM, chuongTrinhKhuyenMaiDetailDTO);
														banHangKhuyenMaiDetailDTOs.push(banHangDetailKhuyenMaiDTO);
													}
													// }
													// }
												}
											}
										} else {
											// là voucher
										}
									}
								}
								
							}else if (size > 1) {
								// có nhiều chương trình khuyến mãi
								km = true;
							}
						}
						if (banHangKhuyenMaiDetailDTOs != null && banHangKhuyenMaiDetailDTOs.length > 0) {
							banHangKhuyenMaiDTO.banHangKhuyenMaiDetailDTOs = banHangKhuyenMaiDetailDTOs;
							banHangKhuyenMaiDTOs.push(banHangKhuyenMaiDTO);
							km = true;
						}
						
						if (km || kmNhomHang) {
							if (km) {
								banHangDetailDTOMain.productCodekiotStrMuaMain = productCodekiotStrMuaMain;
								if (productCodekiotStrMuaMain != null) {
									var productCodekiotStrMua = productCodekiotStrMuaMain;
									for (var i = 0; i < banHangDetailDTOs.length; i++) {
										var banHangDetailDTO = banHangDetailDTOs[i];
										if(productCodekiotStrMua !== undefined && productCodekiotStrMua.includes(',' + banHangDetailDTO.productCokieDTO.codekiot + ',')){
											banHangDetailDTO.productCodekiotStrMuaMain = productCodekiotStrMua;
											banHangDetailDTO.km = false;
											banHangDetailDTO.banHangKhuyenMaiDTOs = null;
										}
									}
								}
							}
							km = true;
							if (kmNhomHang) {
								/*
								 * @set km tất cả sản phẩm cùng loại = false
								 */
								if (categoryIdMuaAlls != null) {
									/*
									 * @Check có tìm sản phẩm có giá nhỏ nhất
									 * không
									 */
									var checkTim = false;
									if(banHangKhuyenMaiDTOs === undefined || banHangKhuyenMaiDTOs === null 
											|| banHangKhuyenMaiDTOs.length <= 0){
										checkTim = true;
									}
									
									/*
									 * @tìm sản phẩm trong đơn hàng nằm trong
									 * nhóm khuyến mãi có giá thấp nhất để đề
									 * xuất khuyến mãi
									 */
									var productCokieDTOMinPrice = null;
									for (var i = 0; i < categoryIdMuaAlls.length; i++) {
										var cateId = categoryIdMuaAlls[i];
										for (var j = 0; j < banHangDetailDTOs.length; j++) {
											var banHangDetailDTO = banHangDetailDTOs[j];
											var productDTO6 = banHangDetailDTO.productCokieDTO;
											if (cateId == productDTO6.categoryId) {
												/*
												 * khi vào khuyến mãi nhóm hàng
												 * thì vẫn giữ nguyên các khuyến
												 * mãi trước đó
												 */
												banHangDetailDTO.km = false;
												if (productDTO6.codekiot !== codeKiotMua) {
													banHangDetailDTO.banHangKhuyenMaiDTOs = null;
												}
												banHangDetailDTO.kmNhomHang = true;
												banHangDetailDTO.categoryIdMuaAlls = categoryIdMuaAlls;
												
												if(checkTim){
													// bắt đầu tìm
													if(productCokieDTOMinPrice === null){
														productCokieDTOMinPrice = productDTO6;
													}else{
														var priceMin = productCokieDTOMinPrice.giaban;
														var priceProductCungNhomKM = productDTO6.giaban;
														if(priceMin > priceProductCungNhomKM){
															productCokieDTOMinPrice = productDTO6;
														}
													}
												}
											}
										}
									}
									if(productCokieDTOMinPrice !== null){
										// add vào chương trình km
										var banHangDetailKhuyenMaiDTO = settingBanHangKhuyenMaiDetailDTO(
												productCokieDTOMinPrice, quantityKM, chuongTrinhKhuyenMaiDetailDTO);
										banHangKhuyenMaiDetailDTOs.push(banHangDetailKhuyenMaiDTO);
										banHangKhuyenMaiDTO.banHangKhuyenMaiDetailDTOs = banHangKhuyenMaiDetailDTOs;
										banHangKhuyenMaiDTOs.push(banHangKhuyenMaiDTO);
									}
									
								}
								
							}
							if (soLuongMuaDTO != null) {
								var discount = 0;
								var unitPrice = banHangDetailDTOMain.unitPrice;
								switch (soLuongMuaDTO.typeDiscount) {
								case $scope.VND:
									discount = soLuongMuaDTO.discount;
									break;
								default:
									var percentDiscount = soLuongMuaDTO.percentDiscount;
									discount = percentDiscount * unitPrice / 100;
									break;
								}
								/*
								 * @bổ sung, chỉnh sửa lại chương trình khuy
								 */
								var hinhThucKhuyenMaiDetailCodeSL = chuongTrinhKhuyenMaiDetailDTO.hinhThucKhuyenMaiDetailCode;
								var chuongTrinhKhuyenMaiDetailDTONameSL = chuongTrinhKhuyenMaiDetailDTO.chuongTrinhKhuyenMaiName;
								var quantityTrongDoHang = banHangDetailDTOMain.quantity+ quantitySanPhamTachSLKM;
								var soLuongTrongCTKM = soLuongMuaDTO.soLuong;
								var checkBangGiaTrongCTKM = false;
								if(hinhThucKhuyenMaiDetailCodeSL === HINH_THUC_KM_THEO_SL_MUA){
									checkBangGiaTrongCTKM = true;
								}else if (hinhThucKhuyenMaiDetailCodeSL === HINH_THUC_KM_THEO_SL_MUA_CO_DINH) {
									if(quantityTrongDoHang === soLuongTrongCTKM){
										checkBangGiaTrongCTKM = true;
									}
								}
								var banHangDetailDTOGiaBanThuong = null;
								if(checkBangGiaTrongCTKM){
									banHangDetailDTOMain.quantity = quantityTrongDoHang;
									banHangDetailDTOMain.price = discount;
									banHangDetailDTOMain.total = discount * quantityTrongDoHang;
									banHangDetailDTOMain.quantitySanPhamTachSLKM = 0;
								}else{
									// tách số lượng của sản phẩm bị dư, so với
									// số lượng km
									/*
									 * @ngày 16/9/2024: chị Hạnh yêu cầu
									 * 
									 * @tách số lượng sản phẩm km theo
									 * HH-SOLUONGMUA_CODINH,
									 * 
									 * @nếu số lượng mua > số lượng khuyến mãi
									 * có định thì những số lượng dư đó sẽ để
									 * tính theo giá bán bình thường
									 */
									 var soLuongDu = quantityTrongDoHang - soLuongTrongCTKM;
									 try {
										var unitPriceGiaBanThuong = banHangDetailDTOMain.unitPrice;
										banHangDetailDTOGiaBanThuong = {
											productCokieDTO:banHangDetailDTOMain.productCokieDTO,
											quantity:soLuongDu,
											unitPrice:unitPriceGiaBanThuong,
											price:unitPriceGiaBanThuong,
											total:soLuongDu*unitPriceGiaBanThuong,
											note:chuongTrinhKhuyenMaiDetailDTONameSL
										}
										banHangDetailDTOMain.quantitySanPhamTachSLKM = soLuongDu;
										banHangDetailDTOMain.quantity = soLuongTrongCTKM;
										banHangDetailDTOMain.price = discount;
										banHangDetailDTOMain.total = discount * soLuongTrongCTKM;
									 } catch (e) {
									 }
								 }
								 banHangDetailDTOMain.banHangDetailDTOGiaBanThuong = banHangDetailDTOGiaBanThuong;
							} else {
								banHangDetailDTOMain = settingPriceByUnitPrice(banHangDetailDTOMain.unitPrice,
										banHangDetailDTOMain);
							}
							banHangDetailDTOMain.km = km;
							banHangDetailDTOMain.kmNhomHang = kmNhomHang;
							banHangDetailDTOMain.banHangKhuyenMaiDTOs = banHangKhuyenMaiDTOs;
							var codeKiot = banHangDetailDTOMain.productCokieDTO.codekiot;
							var banHangDetailDTO = null;
							for (var i = 0; i < banHangDetailDTOs.length; i++) {
								var banHangDetailDTO = banHangDetailDTOs[i];
								if(codeKiot === banHangDetailDTO.productCokieDTO.codekiot){
									banHangDetailDTO = banHangDetailDTO;
									break;
								}
							}
							var index = banHangDetailDTOs.indexOf(banHangDetailDTO);
							banHangDetailDTOs[index]= banHangDetailDTOMain;
						}else{
							/*
							 * @reset lại sản phẩm tách từ ctkm
							 */
							banHangDetailDTOMain.quantitySanPhamTachSLKM = 0;
							banHangDetailDTOMain.banHangDetailDTOGiaBanThuong = null;
							
						}
						if (!km) {
							productCodekiotStrMuaMain = banHangDetailDTOMain.productCodekiotStrMuaMain;
							if (productCodekiotStrMuaMain != null) {
								var productCodekiotStrMua = productCodekiotStrMuaMain;
								for (var i = 0; i < banHangDetailDTOs.length; i++) {
									var item = banHangDetailDTOs[i];
									if(productCodekiotStrMua !== undefined && productCodekiotStrMua.includes("," + item.productCokieDTO.codekiot
											+ ",")){
										item.productCodekiotStrMuaMain = null;
										item.km = false;
										item.banHangKhuyenMaiDTOs = null;
									}
								}
							}
							if (banHangDetailDTOMain.kmNhomHang) {
								categoryIdMuaAlls = banHangDetailDTOMain.categoryIdMuaAlls;
								if (categoryIdMuaAlls != null) {
									for (var i = 0; i < categoryIdMuaAlls.length; i++) {
										var cateId = categoryIdMuaAlls[i];
										for (var j = 0; j < banHangDetailDTOs.length; j++) {
											var banHangDetailDTO = banHangDetailDTOs[j];
											var productDTO6 = banHangDetailDTO.productCokieDTO;
											if (cateId === productDTO6.categoryId) {
												banHangDetailDTO.km = false;
												banHangDetailDTO.kmNhomHang = false;
												banHangDetailDTO.banHangKhuyenMaiDTOs = null;
												banHangDetailDTO.categoryIdMuaAlls = null;
											}
										}
									}
								}

							}
							banHangDetailDTOMain = settingPriceByUnitPrice(banHangDetailDTOMain.unitPrice,
									banHangDetailDTOMain);
							banHangDetailDTOMain.banHangKhuyenMaiDTOs = null;
							banHangDetailDTOMain.categoryIdMuaAlls = null;
							banHangDetailDTOMain.productCodekiotStrMuaMain = null;
							banHangDetailDTOMain.km = km;
							banHangDetailDTOMain.kmNhomHang = kmNhomHang;
							var codeKiot = banHangDetailDTOMain.productCokieDTO.codekiot;
							var banHangDetailDTO = null;
							for (var i = 0; i < banHangDetailDTOs.length; i++) {
								var item = banHangDetailDTOs[i];
								if (codeKiot === item.productCokieDTO.codekiot) {
									banHangDetailDTO = item;
									break;
								}
							}
							var index = banHangDetailDTOs.indexOf(banHangDetailDTO);
							banHangDetailDTOs[index]= banHangDetailDTOMain;
					}
				}else{
					/*
					 * @reset lại ctkm, không áp dụng khuyến mãi
					 */
					banHangDetailDTOMain.quantitySanPhamTachSLKM = 0;
					banHangDetailDTOMain.banHangDetailDTOGiaBanThuong = null;
					banHangDetailDTOMain.quantity = banHangDetailDTOMain.quantity + quantitySanPhamTachSLKM;
					banHangDetailDTOMain = settingPriceByUnitPrice(banHangDetailDTOMain.unitPrice,
							banHangDetailDTOMain);
					banHangDetailDTOMain.banHangKhuyenMaiDTOs = null;
					banHangDetailDTOMain.categoryIdMuaAlls = null;
					banHangDetailDTOMain.productCodekiotStrMuaMain = null;
					banHangDetailDTOMain.km = false;
					banHangDetailDTOMain.kmNhomHang = false;
					var codeKiot = banHangDetailDTOMain.productCokieDTO.codekiot;
					var banHangDetailDTO = null;
					for (var i = 0; i < banHangDetailDTOs.length; i++) {
						var item = banHangDetailDTOs[i];
						if (codeKiot === item.productCokieDTO.codekiot) {
							banHangDetailDTO = item;
							break;
						}
					}
					var index = banHangDetailDTOs.indexOf(banHangDetailDTO);
					banHangDetailDTOs[index]= banHangDetailDTOMain;
				}
				return banHangDetailDTOs;
		  	}
		  	
		  	function settingPriceByUnitPrice(unitPrice, banHangDetailDTO) {
				var price = unitPrice;
				var discount = 0;
				var percentDiscount = 0;
				var type = banHangDetailDTO.typeDiscount;
				if (type != null && "" !== type) {
					switch (type) {
					case "vnd":
						discount = banHangDetailDTO.discount;
						price = unitPrice - discount;
						percentDiscount = discount * 100 / unitPrice;
						break;

					case "phantram":
						percentDiscount = banHangDetailDTO.percentDiscount;
						discount = unitPrice * percentDiscount / 100;
						price = unitPrice - discount;
						break;
					}
				}
				banHangDetailDTO.price = price;
				banHangDetailDTO.discount = discount;
				banHangDetailDTO.percentDiscount = percentDiscount;
				banHangDetailDTO.unitPrice = unitPrice;
				banHangDetailDTO.total = roundCus(banHangDetailDTO.quantity * price,0);
				return banHangDetailDTO;
			}
		  	
		  	function settingBanHangKhuyenMaiDetailDTO(
					productDTO6, quantityKM, chuongTrinhKhuyenMaiDetailDTO2){
				var giaBan = productDTO6.giaban;
				var price = 0;
				var total = 0;
				var typeDiscount = chuongTrinhKhuyenMaiDetailDTO2.typeDiscount;
				if (typeDiscount != null) {
					var discount = 0;
					switch (typeDiscount) {
					case $scope.PERCENT:
						discount = chuongTrinhKhuyenMaiDetailDTO2.percentDiscount * giaBan / 100;
						price = giaBan - discount;
						break;
					case $scope.VND:
						discount = chuongTrinhKhuyenMaiDetailDTO2.discount;
						price = giaBan - discount;
						break;
					}
					total = giaBan * quantityKM - discount;
					if (!chuongTrinhKhuyenMaiDetailDTO2.hangTangKhongNhanSoLuong) {
						total = giaBan * quantityKM - discount * quantityKM;
					}
				}
				var banHangDetailKhuyenMaiDTO = {
						productCokieDTO:productDTO6,
						quantity:quantityKM,
						price:price,
						unitPrice:giaBan,
						typeDiscount:typeDiscount,
						discount:discount,
						percentDiscount:chuongTrinhKhuyenMaiDetailDTO2.percentDiscount,
						total:total,
						chuongTrinhKhuyenMaiId:chuongTrinhKhuyenMaiDetailDTO2.chuongTrinhKhuyenMaiId,
						chuongTrinhKhuyenMaiName:chuongTrinhKhuyenMaiDetailDTO2.chuongTrinhKhuyenMaiName
				};
				return banHangDetailKhuyenMaiDTO;
		  	}
		  	
		  	function settingProductDTO6SanPhamCungLoai(item){
		  		var productDTO6DetailsCungLoai = item.productDTO6DetailsCungLoai;
		  		if (productDTO6DetailsCungLoai != null
						&& productDTO6DetailsCungLoai.length > 0) {
		  			var productDTO6Detail = productDTO6DetailsCungLoai.filter(function(option) {
					       if (option.productID === item.id) {
					    	   item.productDTO6Detail = option;
					       }
						});
				}
				return item;
		  	}
		  	
		  	/* tải dữ liệu */
		  	function fetchDataFromIndexedDB(tableName) {
		  	  var databaseName = 'kiotlix';
		  	  var objectStoreName = tableName;

		  	  var deferred = $q.defer(); // Create a deferred object for
											// handling asynchronous operations

		  	  // Open the IndexedDB database
		  	  var request = $window.indexedDB.open(databaseName);

		  	  request.onsuccess = function(event) {
		  	    var db = event.target.result;

		  	    // Start a transaction and get the object store
		  	    var transaction = db.transaction(objectStoreName, 'readonly');
		  	    var objectStore = transaction.objectStore(objectStoreName);

		  	    var data = [];

		  	    // Open a cursor to iterate over the records in the object store
		  	    var cursorRequest = objectStore.openCursor();

		  	    cursorRequest.onsuccess = function(event) {
		  	      var cursor = event.target.result;

		  	      if (cursor) {
		  	        // Retrieve the data from the cursor and add it to the data
					// array
		  	        data.push(cursor.value);

		  	        cursor.continue();
		  	      } else {
		  	        // Cursor has reached the end, resolve the deferred object
					// with the data array
		  	    	var jsonData = JSON.stringify(data);
		  	        deferred.resolve(jsonData);
		  	      }
		  	    };

		  	    cursorRequest.onerror = function(event) {
		  	      // An error occurred while iterating over the records,
					// reject the deferred object with the error
		  	      deferred.reject(event.target.error);
		  	    };
		  	  };

		  	  request.onerror = function(event) {
		  	    // An error occurred while opening the database, reject the
				// deferred object with the error
		  	    deferred.reject(event.target.error);
		  	  };

		  	  return deferred.promise; // Return a promise that resolves with
										// the retrieved data
		  	}
		  	/* end tải dữ liệu */
		  	
			// Disable default IE help popup
			window.onhelp = function() {
			    return false;
			};
			window.onkeydown = evt => {
				try {
					if (typeof $scope !== 'undefined' && $scope.loading) {
						dangerToast('Đang thanh toán, vui lòng chờ!');
						return false;
					}
				} catch (e) {
					// TODO: handle exception
				}
			    switch (evt.keyCode) {
			        // ESC
			        case 27:
			            onEsc();
			         /*
						 * // Access the AngularJS controller scope var scope =
						 * angular.element(document.getElementById('banHangControllerOffline')).scope(); //
						 * Call the $scope.addTab function scope.addTab();
						 */
			            break;
			        // F1
			        case 112:
			            onF1();
			            break;
			          // F3
			        case 114:
			            onF3();
			            break;
			            // F4
			        case 115:
			            onF4();
			            break;
			            //17-01-2025: chị Hạnh yêu cầu bỏ
//			        case 116:
//			            onF5();
//			            break;
			          // F8
			        case 119:
			            onF8();
			            break;
			            // F9
			        case 120:
			        	onF9();
			            break;
			        case 121:
				        // F10
			        	onF10Temp();
			            break;
			        case 13:
			        	// enter
			        	$scope.checkEnter = true;
			        	onEnter();
			            break;
			        // Fallback to default browser behaviour
			        default:
			            return true;
			    }
			    // Returning false overrides default browser event
			    return false;
			};
			function onEsc() {
				
			}
			function onF1() {
				// thêm hóa đơn
				$scope.addTab();
			}
			function onF3() {
				// tìm sản phẩm
				document.getElementById('autoComplete_product').focus();
				document.getElementById('autoComplete_product').select();
			}
			function onF4() {
				// tìm khách hàng
				var autoComplete_customer = 'autoComplete_customer_' + $scope.activeTab;
				var element = document.getElementById(autoComplete_customer);
				if (element) {
			        element.focus();
			        element.select();
			      }
				clickBtnUpdateView();
			}
			function onF4_2(tabIndex) {
				// tìm khách hàng
				document.getElementById('menuformid:tabView:' + tabIndex + ':id_complete_customerdto_input').focus();
				document.getElementById('menuformid:tabView:' + tabIndex + ':id_complete_customerdto_input').select();
			}
			function onF5(){
				var taiLaiTrang = true;
				if($scope.tabs !== undefined && $scope.tabs !== null && $scope.tabs.length > 0){
					for (var i = 0; i < $scope.tabs.length; i++) {
						var tab = $scope.tabs[i];
						var banHangDTO = tab.banHangDTO;
						if(banHangDTO !== undefined && banHangDTO !== null){
							var banHangDetailDTOs = banHangDTO.banHangDetailDTOs;
							if(banHangDetailDTOs !== undefined && banHangDetailDTOs !== null && banHangDetailDTOs.length > 0){
								//có chi tiết đơn hàng, không cho tải lại trang
								taiLaiTrang = false;
								break;
							}
						}
					}
				}
				if(taiLaiTrang){
					// Tải lại trang
			        location.reload(); // Hoặc sử dụng window.location.reload()
				}else{
					var msg = "Hóa đơn đã có sản phẩm. Vui lòng xóa tất cả sản phẩm để tải lại trang. ";
					utilityLib.dialogErrMsg(msg);
				}
			}
			function onF8() {
				// khách thanh toán
				var id = 'khachthanhtoan_banhang_' + $scope.activeTab;
				document.getElementById(id).focus();
				document.getElementById(id).select();
				clickBtnUpdateView();
			}
			function onF8_2(tabIndex) {
				// tìm khách hàng
				document.getElementById('menuformid:tabView:' + tabIndex + ':khachthanhtoan_banhang_input').focus();
				document.getElementById('menuformid:tabView:' + tabIndex + ':khachthanhtoan_banhang_input').select();
			}
			
			function onF9() {
				// thanh toán
				const button = document.getElementById('btn_thanhtoan');
			    button.click();
			}
			
			function onF10Temp(){
				const button = document.getElementById('btnCanDienTu');
			    // Click the button programmatically
			    button.click();
			}

			function onEnter() {
				try {
					if($scope.loading){
						dangerToast('Bạn đăng bấm Enter. Đang thanh toán vui lòng chờ!');
						return;
					}
				} catch (e) {
					// TODO: handle exception
				}
				// dummy element
				if (checkProductArrayMainLength !== 0) {
					checkProductArrayMainLength = 0;
					return;
				}
				var autoCompleteProduct = document.getElementById('autoComplete_product');
				// check for focus
				var isFocusedAutoCompleProduct = (document.activeElement === autoCompleteProduct);
				if (isFocusedAutoCompleProduct) {
					// quét sản phẩm
					var productCodeSearchTemp = document.getElementById('autoComplete_product').value;
					var productCodeSearch = productCodeSearchTemp;
					if ($scope.canDienTu) {
						/*
						 * @Phân tách mã vạch cân điện tử, Mã hàng là 7 số đầu,
						 * 2900235008957
						 */
						var codeKiotShow = productCodeSearchTemp;
						var length = codeKiotShow.length;
						try {
							productCodeSearch = codeKiotShow.substring(0, length - 6);
						} catch (e) {
						}
					}
					if (productCodeSearch != '') {
						getProductLixByCodeKiot(productCodeSearch).then((data) => {
							if(data !== undefined){
								var dataJson = JSON.parse(data);
								var tinhTrangSanPhamCode = dataJson.tinhTrangSanPhamCode;
								try {
									if(tinhTrangSanPhamCode != undefined && tinhTrangSanPhamCode != null && '9-3' === tinhTrangSanPhamCode){
						        		dangerToast('Sản phẩm đã ngừng kinh doanh');
						        		return;
						        	}
								} catch (e) {
								}
								banHangDetailDTOAdd(dataJson);
							}else{
								// tìm trong list đã tải trước
								var productArray = $scope.data;
							    var checkSearch = false;
								productArray.filter(function(option) {
							       try {
							    	   var productSearchByEnter = null;
							    	   var barCodes = option.barCodes;
							    	   var productCodeSearchLowerCase = productCodeSearch.toLowerCase();
										if(barCodes !== undefined && barCodes !== null){
									        if (barCodes.toLowerCase().includes(productCodeSearchLowerCase)) {
									        	option.barcodeCurrent = productCodeSearch;
									        	productSearchByEnter = option;
									        }
										}
										if(productSearchByEnter === null){
											if (option.codekiot.toLowerCase() === productCodeSearchLowerCase) {
										    	   var tinhTrangSanPhamCode = option.tinhTrangSanPhamCode;
													try {
														if(tinhTrangSanPhamCode != undefined && tinhTrangSanPhamCode != null && '9-3' === tinhTrangSanPhamCode){
											        		dangerToast('Sản phẩm đã ngừng kinh doanh');
											        		return;
											        	}
													} catch (e) {
													}
													option.barcodeCurrent = null;
													productSearchByEnter = option;
										       }
										}
										if(productSearchByEnter !== null){
											banHangDetailDTOAdd(productSearchByEnter);
									    	checkSearch = true;
									    	return true;
										}
										
									} catch (e) {
									}
								});
								if(!checkSearch){
									var canDienTuStr = $scope.canDienTu ? 'Bạn đang mở quét mã vạch cân điện tử':'';
									var message = 'Không tìm thấy sản phẩm hoặc đã bị ngừng kinh doanh ở chi nhánh <div>' + productCodeSearch + '</div>' +
									canDienTuStr;
									// tìm dưới db = api
									$http.get('/kiot/api/data/danhMuc/sanPham/code/'+productCodeSearch,{
										params: {
											  branchId: $scope.categoryInventorySelect.branchId
										    },
										    headers: {
										        'Content-Type': contentType,
										        'Authorization': accessToken
										    }
									  }).then(function(response) {
								        // Handle the successful response
								        var data = response.data.data;
								        if (data != undefined && data !== null && '' !== data) {
								        	var tinhTrangSanPhamCode = data.tinhTrangSanPhamCode;
								        	try {
								        		if(tinhTrangSanPhamCode != undefined && tinhTrangSanPhamCode != null && '9-3' === tinhTrangSanPhamCode){
									        		dangerToast('Sản phẩm đã ngừng kinh doanh');
									        		return;
									        	}
											} catch (e) {
											}
								        	$scope.data.push(data);
									        addProductLix(data);
									        banHangDetailDTOAdd(data);
										    console.log('onsuccess add products by codekiot');
										}else {
											document.getElementById('autoComplete_product').select();
											utilityLib.dialogErrMsg(message);
										}
								      })
								      .catch(function(error) {
								        // Handle any errors that occurred
										// during the API call
								    	document.getElementById('autoComplete_product').select();
								    	utilityLib.dialogErrMsg(message);
								    	var errMsg = error.data.msg;
									    console.log('Error:' + errMsg);
								      });
								}
							}
					    });
					}else {
						var keyVoucher = document.getElementById('ipt_voucher').value;
						if (keyVoucher != '') {
							$scope.voucherDetailCode = keyVoucher;
							$scope.apDungVoucher();
						}
					}
				}else {
					var keyVoucher = document.getElementById('ipt_voucher').value;
					if (keyVoucher != '') {
						$scope.voucherDetailCode = keyVoucher;
						$scope.apDungVoucher();
					}
				}
			}
			
			$scope.closeDialogKhongTimThaySanPham = function(close){
				if (close === 'close') {
					$('#dlg_open_khongtimthaysanpham').modal('hide');
				}
			};
			$scope.imageUrl = '';
			$scope.showImageDialog = function(banHangDetailDTO){
				var pathImage = banHangDetailDTO.productCokieDTO.path;
				$scope.imageUrl = null;
				if(pathImage !== undefined && pathImage !== null){
					$scope.imageUrl = pathImage;
				}
				$('#dlg_open_showImage').modal('show');
			};
			$scope.closeImageDialog = function(banHangDetailDTO){
				$scope.imageUrl = '';
				$('#dlg_open_showImage').modal('hide');
			};
			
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
					
		 // Initialization code
			// Usage example
 
 // chị Hạnh yêu cầu thêm chức năng thiết lập in
 $scope.thietLapIn = null;
 var surfixThietLapIn = '_ThietLapIn';
 $scope.openDialogThietLapIn = function() {
     $('#dialogThietLapIn').modal('show'); // Show the modal dialog
 };
 
 $scope.closeDialogThietLapIn = function(){
	 $('#dialogThietLapIn').modal('hide'); // close the modal dialog
 }
 
 $scope.apDungThietLapIn = function(){
	// Store data in localStorage
	 var soBanIn = $scope.thietLapIn.soBanIn;
	 if(soBanIn < 1){
		 dangerToast('Số bản in (Liên) không được nhỏ hơn 1. Vui lòng nhập lại!');
		 return;
	 }
	 var userName = $scope.accountDTO.userName;
	 var key = userName + surfixThietLapIn;
	 var dataJson = JSON.stringify($scope.thietLapIn);
     localStorage.setItem(key, dataJson);
     $scope.closeDialogThietLapIn();
 }
 // tải thiết lại in từ server
 $scope.taiThietLapIn = function(){
	 utilityDongBo.timNhanVienTheoId();
 }
 
 function findThietLapIn(){
// var userName = $scope.accountDTO.userName;
// var key = userName + surfixThietLapIn;
// var thietLapInLocalStorage = localStorage.getItem(key);
// if (thietLapInLocalStorage === undefined || thietLapInLocalStorage === null)
// {
// $scope.thietLapIn = {
// soBanIn:1
// }
// }else{
// $scope.thietLapIn = JSON.parse(thietLapInLocalStorage);
// }
	 var soBanIn = $scope.accountDTO.soBanIn;
	 if(soBanIn === 0){
		 soBanIn = 1;
	 }
	 $scope.thietLapIn = {
			 soBanIn:soBanIn
	 }
 }
 
 $scope.findByFile = true;
 const delayBetweenCalls = 300; // Set the desired delay in milliseconds
 // giản cách thời gian đọc api sản phẩm
 function executePromiseWithDelaySanPham(i, branchId) {
 		  return new Promise((resolve, reject) => {
 		    setTimeout(() => {
 		      utilityDongBo.dongBoSanPhamFile(i, branchId)
 		        .then(resolve)
 		        .catch(reject);
 		      console.log('executePromiseWithDelaySanPhams:'+ (delayBetweenCalls * i));
 		   }, delayBetweenCalls * i);
    });
 }
 /* start đồng bộ từ file sản phẩm */
function dongBoDanhMucByFile() {
		clearTableProductLix();
		var totalRecord = $scope.sanPhamTotal;
		var branchId = $scope.categoryInventorySelect.branchId;
		if(totalRecord === 0){
			dangerToast('Không có dữ liệu sản phẩm từ file. Hệ thống sẽ lấy dữ liệu từ database!');
			utilityDongBo.sanPhamTotal(branchId);
		}else{
			console.log('branchId:'+ branchId);
			console.log('totalRecord:'+ totalRecord);
			
			const promises = [];
// for (var i = 0; i < totalRecord; i++) {
// const promise = utilityDongBo.dongBoSanPhamFile(i,branchId);
// promises.push(promise);
// }
			
			for (let i = 0; i < totalRecord; i++) {
				  const promise = executePromiseWithDelaySanPham(i, branchId);
				  promises.push(promise);
			}
			
			Promise.all(promises)
			  .then(function() {
			    // All promises have resolved
				  dongBoCacDanhMucConLai(branchId);
			  })
			  .catch(function(error) {
			    // At least one promise was rejected
			    console.log('Loading error:', error);
			  });
		}
	}

function dongBoCacDanhMucConLai(branchId){
	 console.log('Loading complete product lix');
		const date = new Date();
		const options = { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
		const formattedDate = date.toLocaleString('en-GB', options);
// utilityDongBo.dongBoPriceBook(formattedDate,branchId);
		try {
			utilityDongBo.priceBookDetailTotal(formattedDate,branchId);
		} catch (e) {
			console.error('Error:', e.message);
		}
		try {
			utilityDongBo.dongBoCustomer();
		} catch (e) {
			console.error('Error:', e.message);
		}
		try {
			utilityDongBo.dongBoChuongTrinhKhuyenMaiDetail(branchId);
		} catch (e) {
			console.error('Error:', e.message);
		}
		try {
			utilityDongBo.dongBoDoiTuongKhachHang();
		} catch (e) {
			console.error('Error:', e.message);
		}
		try {
			utilityDongBo.dongBoMayTinhTien(branchId);
		} catch (e) {
			console.error('Error:', e.message);
		}
		utilityLib.closeDialog();
}

$scope.doiTuongKhachHangs = [];
$scope.selectDoiTuongKhachHangDTO = async function(banHangDTO){
	try{
		var resultBanHangDTO = await settingChuongTrinhKmHoaDonTangHang(banHangDTO);
		banHangDTO = resultBanHangDTO.banHangDTO;
		var banHangDetailDTOs = banHangDTO.banHangDetailDTOs;
		// tính lại tổng bill
		var resultTinhToanTienBill = tinhToanTienBill(banHangDetailDTOs);
		var total = resultTinhToanTienBill.total;
		var totalQuantity = resultTinhToanTienBill.totalQuantity;
		
		// tính lại số lượng, tổng tiền
		var resultTinhToanTienKmHDTrongBill = utilityLib.tinhToanTienKmHDTrongBill(banHangDTO);
		var tongTienKhuyenMaiHD = resultTinhToanTienKmHDTrongBill.tongTienKhuyenMaiHD;
		var tongSoLuongKhuyenMaiHD = resultTinhToanTienKmHDTrongBill.tongSoLuongKhuyenMaiHD;
		
		total = total + tongTienKhuyenMaiHD;
		total = roundCus(total,0);
		totalQuantity = totalQuantity + tongSoLuongKhuyenMaiHD;
		// cài đặt thông tin giảm giá, cần trả, tiền thừa của hóa đơn
		var resultCaiDatThongTinGiamGiaCanTraTienThua = caiDatThongTinGiamGiaCanTraTienThua(banHangDTO,total,totalQuantity,resultTinhToanTienBill.tongTienChietKhauSP);
		banHangDTO = resultCaiDatThongTinGiamGiaCanTraTienThua.banHangDTO;
		settingCookie($scope.tabs);
//		gửi sang màn hình phụ
		sendBroadcast(banHangDTO);
	}catch(e){
		 console.error('Error in selectDoiTuongKhachHangDTO:', error);
	}
};

/*
 * @Hồng Anh yêu cầu lưu bản giá khi chọn ở client
 */
var priceBookLastChoose = null;
function settingPriceBookLastChoose(priceBookChoose){
	// Store data in localStorage
// var userName = $scope.accountDTO.userName;
// var key = userName + surfixPriceBook;
// var dataJson = JSON.stringify($scope.thietLapIn);
// localStorage.setItem(key, dataJson);
     priceBookLastChoose = priceBookChoose;
 }

/*
 * @Thêm ngày 4-12-2023, Hồng Anh yêu cầu hiển thị cảnh báo khi sản phẩm không
 * nằm trong bảng giá
 */
$scope.actionClose = utilityLib.getActionClose();
var infoProductDTOKhongThuocBangGia = {
		productCokieDTO:null,
		quantity:0,
		giaBan:0,
		sttMax:0
};

$scope.closeDialogKhongThuocBangGia = function(close){
	if (close === $scope.actionClose) {
		$('#dlg_open_khongthuocbanggia').modal('hide');
	}
	infoProductDTOKhongThuocBangGia.productCokieDTO = null;
	infoProductDTOKhongThuocBangGia.quantity = 0;
	infoProductDTOKhongThuocBangGia.giaBan = 0;
	infoProductDTOKhongThuocBangGia.sttMax = 0;
};

function settingBanHangDetailDTOByProductDTO(productDTO,quantity,giaBan,sttMax){
	productDTO = settingProductDTO6SanPhamCungLoai(productDTO);
	var banHangDetailDTO = new BanHangDetailDTO(0,productDTO,quantity,giaBan,
	        0,0,giaBan,roundCus(quantity * giaBan, 0),$scope.VND,0,sttMax,
	        false,false,[],null
	);
	return banHangDetailDTO;
}

function capNhatThongTinDonHang(banHangDetailDTOs,banHangDetailDTOMain,banHangDTO,productDTO){
	settingChuongTrinhKhuyenMais(banHangDetailDTOs, banHangDetailDTOMain);
	// }
	// cập nhật lại thông tin đơn hàng
	// settingBanHangDetailDTO(banHangDTO);
	banHangDTO.banHangDetailDTOs = banHangDetailDTOs;
	
	try {
		var quantity1 = banHangDetailDTOMain.quantity; 
		var price1 = banHangDetailDTOMain.price;
		utilityLib.settingCayBangGia(quantity1, price1, productDTO);
	} catch (e) {
	}
	
	// tabUpdate.banHangDTO = banHangDTO;
	// $scope.tabs[$scope.activeTab] = tabUpdate;
  	settingBanHangDetailDTO(banHangDTO);
  	
  	try {
		settingCookie($scope.tabs);
	} catch ( e) {
	}

	try {
		// You can adjust the delay as needed
		$timeout(function () {
			var autoCompleteProduct = document.getElementById('autoComplete_product');
	        if (autoCompleteProduct) {
	        	autoCompleteProduct.focus();
				autoCompleteProduct.select();
	        }
	      }, 50);
	} catch (e) {
	}
	
}

// đồng ý cho sản phẩm không thuộc bảng giá thêm vào đơn hàng
$scope.themSanPhamKhongThuocBangGia = function(){
	var index = findIndexTab();
	var tabUpdate = $scope.tabs[index];
		
  	var banHangDTO = tabUpdate.banHangDTO;
  	var banHangDetailDTOs = banHangDTO.banHangDetailDTOs;
  	var sttMax = 0;
  	if (banHangDetailDTOs == null) {
		banHangDetailDTOs = [];
	} else {
		if(banHangDetailDTOs.length > 0){
			sttMax = banHangDetailDTOs[0].stt;
		}
		// lấy ra số tt lớn nhất
	}
  	sttMax = sttMax + 1;
  	var productDTOKhongThuocBangGia = infoProductDTOKhongThuocBangGia.productCokieDTO;
  	var quantityKhongThuocBangGia = infoProductDTOKhongThuocBangGia.quantity;
  	var giaBanKhongThuocBangGia = infoProductDTOKhongThuocBangGia.giaBan;
  	var sttMax = infoProductDTOKhongThuocBangGia.sttMax;
  	var banHangDetailDTO =  settingBanHangDetailDTOByProductDTO(productDTOKhongThuocBangGia,quantityKhongThuocBangGia,giaBanKhongThuocBangGia,sttMax);
	banHangDetailDTOs.push(banHangDetailDTO);
	
	// cập nhật lại các thông tin khuyến mãi, giảm giá,...
	capNhatThongTinDonHang(banHangDetailDTOs,banHangDetailDTO,banHangDTO,productDTOKhongThuocBangGia);
  	
	$scope.closeDialogKhongThuocBangGia($scope.actionClose);
};

// tải thiết lại in từ server
$scope.taiBanHangCongNo = function(){
	 utilityDongBo.timNhanVienTheoId();
}
$scope.banHangCongNo = false;
function findBanHangCongNo(){
	$scope.banHangCongNo = $scope.accountDTO.banHangCongNo;
	 
}

// danh sách máy tính tiền
$scope.mayTinhTiens = [];

var HINH_THUC_KM_HOADON_GIAM_GIA_HANG = 'HD-GIAMGIAHANG';
var HINH_THUC_KM_HOADON_GIAM_GIA = 'HD-GIAMGIA';


function caiDatThongTinGiamGiaCanTraTienThua(banHangDTO,total,totalQuantity,tongTienChietKhauSPBill){
	var discount = banHangDTO.discount;
	var typeDiscount = banHangDTO.typeDiscount;
	if (typeDiscount != null && $scope.PERCENT === typeDiscount) {
		discount = banHangDTO.percentDiscount * total / 100;
	}
	var percenDiscount = banHangDTO.percentDiscount;
	if (typeDiscount != null && $scope.VND === typeDiscount && total != 0) {
		percenDiscount = discount * 100 / total;
	}
	discount = roundCus(discount,0);
	banHangDTO.discount = discount;
	banHangDTO.percentDiscount = percenDiscount;
	var canTra = total - discount + banHangDTO.otherPrice;
	banHangDTO.canTra = canTra;
// var khachDuaNumber = parseInt(banHangDTO.khachDua.replace(/,/g, ""), 10);
	var khachDuaNumber = banHangDTO.khachDua;
	try {
		khachDuaNumber = parseInt(khachDuaNumber.replace(/,/g, ""), 10);
	} catch (e) {
	}
	if ($scope.tabIndexChild != 2) {
		var tienThua = khachDuaNumber - canTra;
		banHangDTO.tienThua = tienThua;
	} else {
		var tienThua = canTra;
		banHangDTO.tienThua = tienThua;
	}
	banHangDTO.total = total;
	banHangDTO.totalQuantity = totalQuantity;
	
	// tính toán chiết khấu hddt
	var tienhoadon = banHangDTO.canTra;
	var tongTienChietKhauSP = 0;
	var tongTienChietKhauSPStr = null;
	if(tuDongChuyenHoaDon){
		tongTienChietKhauSP = tongTienChietKhauSPBill;
		tienhoadon = tienhoadon - tongTienChietKhauSP;
		// chiết khấu
		tienhoadon = Math.round(tienhoadon)
		var tienThua = banHangDTO.khachDua - tienhoadon;
		banHangDTO.tienThua = tienThua;
		tongTienChietKhauSPStr = utilityLib.settingTongTienChietKhauStr(tongTienChietKhauSP);
	}
	console.log("tienhoadon " + tienhoadon);
	banHangDTO.tongTienChietKhauSP = tongTienChietKhauSP;
	banHangDTO.tongTienChietKhauSPStr = tongTienChietKhauSPStr;
	banHangDTO.tuDongChuyenHoaDon = tuDongChuyenHoaDon;
	banHangDTO.canTra = tienhoadon;
	
	return{banHangDTO};
}

//
var chuongTrinhKhuyenMaiDetailGioiHanSoLuongKhuyenMai = null;

$scope.changeQuantityKmHoaDon = function(item,item_detail){
	var valueMax = item.quantityKMTotal;
	var productKms = item.productDTO8sTang;
	var quantiyTotalKm = 0;
	var productArrayLength = productKms.length;
	var checkErr = false;
	if(productArrayLength == 1){
		if (item_detail.quantityKm > valueMax) {
	        item_detail.quantityKm = valueMax;
	        checkErr = true;
	    }
	}else{
		for (var i = 0; i < productArrayLenght; i++) {
			var array_element = productKms[i];
			quantiyTotalKm += array_element.quantityKm;
		}
		if(quantiyTotalKm > valueMax){
			item_detail.quantityKm = 0;
			checkErr = true;
		}
	}
	
	if(checkErr){
		dangerToast('Số lượng khuyến mãi không hợp lệ');
	}
}

function tinhToanTienBill(banHangDetailDTOs){
	var total = 0;
    var totalQuantity = 0;
    var tongTienChietKhauSP = 0;
	for (var i = 0; i < banHangDetailDTOs.length; i++) {
		var banHangDetailDTO = banHangDetailDTOs[i];
		var totalDetail = banHangDetailDTO.total;
		total += totalDetail;
		totalQuantity += banHangDetailDTO.quantity;
		// tính chiết khấu hddt
		if(tuDongChuyenHoaDon){
			var productCokieDTO = banHangDetailDTO.productCokieDTO;
			if(productCokieDTO.giam20){
				var total1 = totalDetail*0.01;
				var total20 = total1 * 0.2;
				tongTienChietKhauSP += total20;
			}
		}
		// tính tiền của sản phẩm khuyến mãi
		var banHangKhuyenMaiDTOs = banHangDetailDTO.banHangKhuyenMaiDTOs;
		if (banHangKhuyenMaiDTOs != null && banHangKhuyenMaiDTOs.length > 0) {
			for (var j = 0; j < banHangKhuyenMaiDTOs.length; j++) {
				var banHangKhuyenMaiDTO = banHangKhuyenMaiDTOs[j];
				var banHangKhuyenMaiDetailDTOs = banHangKhuyenMaiDTO
				.banHangKhuyenMaiDetailDTOs;
				if (banHangKhuyenMaiDetailDTOs != null && banHangKhuyenMaiDetailDTOs.length > 0) {
					for (var z = 0; z < banHangKhuyenMaiDetailDTOs.length; z++) {
						var banHangKhuyenMaiDetailDTO = banHangKhuyenMaiDetailDTOs[z];
						var totalKm = banHangKhuyenMaiDetailDTO.total;
// if (totalKm != 0) {
						total += totalKm;
						totalQuantity += banHangKhuyenMaiDetailDTO.quantity;
// }
						if(tuDongChuyenHoaDon){
							var productCokieDTOKm = banHangKhuyenMaiDetailDTO.productCokieDTO;
							if(productCokieDTOKm.giam20){
								var total1Km = totalKm*0.01;
								var total20Km = total1Km * 0.2;
								tongTienChietKhauSP += total20Km;
							}
						}
					}
				}
			}
		}
		// tính tiền sản phẩm tách từ chương trình khuyến mãi theo số lượng cố
		// định
		var banHangDetailDTOGiaBanThuong = banHangDetailDTO.banHangDetailDTOGiaBanThuong;
		if(utilityLib.checkDataExists(banHangDetailDTOGiaBanThuong)){
			total += banHangDetailDTOGiaBanThuong.total;
			totalQuantity += banHangDetailDTOGiaBanThuong.quantity;
			// tính chiết khấu hddt
			if(tuDongChuyenHoaDon){
				var productCokieDTO = banHangDetailDTOGiaBanThuong.productCokieDTO;
				if(productCokieDTO.giam20){
					var total1 = totalDetail*0.01;
					var total20 = total1 * 0.2;
					tongTienChietKhauSP += total20;
				}
			}
		}
	}
	return { total, totalQuantity, tongTienChietKhauSP };
}

function caiDatQuantityMinCuaSPKmTrongBillAndTongTienCuaSPKmTrongBill(banHangDTO,productDTO6One,totalBillTruKm,banHangDetailDTOBill,tinhQuantityAndTotalMin,chuongTrinhKhuyenMaiId){
	var quantityMinCuaSPKmTrongBill = 0;
	var tongTienCuaSPKmTrongBill = 0;
	var banHangDetailDTOCheckBills = banHangDTO.banHangDetailDTOs;
	var banHangKhuyenMaiDTOHDCheckBill2Arr = banHangDTO.banHangKhuyenMaiDTOHD;
	// số lượng nằm trong danh sách khuyến mãi của sản phẩm trên đơn hàng
	var quantityProductCokieDTOCheckBillKm2 = 0;
	if(banHangKhuyenMaiDTOHDCheckBill2Arr !== undefined && banHangKhuyenMaiDTOHDCheckBill2Arr !== null && banHangKhuyenMaiDTOHDCheckBill2Arr.length > 0){
		for(var a = 0;a<banHangKhuyenMaiDTOHDCheckBill2Arr.length;a++){
			var banHangKhuyenMaiDTOHDCheckBill2 = banHangKhuyenMaiDTOHDCheckBill2Arr[a];
			if(chuongTrinhKhuyenMaiId === banHangKhuyenMaiDTOHDCheckBill2.chuongTrinhKhuyenMaiId){
				var banHangKhuyenMaiDetailDTOsCheckBill = banHangKhuyenMaiDTOHDCheckBill2.banHangKhuyenMaiDetailDTOs;
				if(banHangKhuyenMaiDetailDTOsCheckBill !== undefined && banHangKhuyenMaiDetailDTOsCheckBill !== null 
						&& banHangKhuyenMaiDetailDTOsCheckBill.length > 0){
					var productCodeKm = productDTO6One.codekiot;
					var totalCTKM = banHangKhuyenMaiDTOHDCheckBill2.tongTienHang;
					for (var i = 0; i < banHangKhuyenMaiDetailDTOsCheckBill.length; i++) {
						var banHangKhuyenMaiDetailDTOCheckBill = banHangKhuyenMaiDetailDTOsCheckBill[i];
						var priceBanHangKhuyenMaiDetailDTOCheckBill = banHangKhuyenMaiDetailDTOCheckBill.unitPrice;
						var productCokieDTOCheckBillKm = banHangKhuyenMaiDetailDTOCheckBill.productCokieDTO;
						if(productCodeKm === productCokieDTOCheckBillKm.codekiot){
							if(!tinhQuantityAndTotalMin){
								// set lại số lượng và tổng tiền của sản phẩm km
								// trong bill
								if(banHangDetailDTOBill !== null){
									var quantityBill = banHangDetailDTOBill.quantity + banHangKhuyenMaiDetailDTOCheckBill.quantity;
									// cập nhật lại số lượng trong bill của sản
									// phẩm nằm trong ds km
									for (var j = 0; j < banHangDetailDTOCheckBills.length; j++) {
										var banHangDetailDTOCheckBill = banHangDetailDTOCheckBills[j];
										if(banHangDetailDTOCheckBill.productCokieDTO.codekiot === banHangDetailDTOBill.productCokieDTO.codekiot){
											banHangDetailDTOCheckBill.quantity = quantityBill;
											banHangDetailDTOCheckBill.total = banHangDetailDTOCheckBill.quantity * banHangDetailDTOCheckBill.price;
											banHangDetailDTOBill = banHangDetailDTOCheckBill;
											break;
										}
									}
								}
							}else{
								quantityProductCokieDTOCheckBillKm2 = banHangKhuyenMaiDetailDTOCheckBill.quantity;
								var quantityProductCokieDTOCheckBillKm = banHangKhuyenMaiDetailDTOCheckBill.quantity;
								if(banHangDetailDTOBill !== null){
									var quantityBanHangDetailDTOBill = banHangDetailDTOBill.quantity;
									quantityProductCokieDTOCheckBillKm = quantityProductCokieDTOCheckBillKm + quantityBanHangDetailDTOBill;
								}
								
								quantityMinCuaSPKmTrongBill = utilityLib.tinhQuantityMinTrongBill(quantityProductCokieDTOCheckBillKm
										,priceBanHangKhuyenMaiDetailDTOCheckBill,totalBillTruKm,totalCTKM).quantityMinCuaSPKmTrongBill;
								
								if(quantityProductCokieDTOCheckBillKm >= quantityMinCuaSPKmTrongBill ){
									tongTienCuaSPKmTrongBill = quantityMinCuaSPKmTrongBill * priceBanHangKhuyenMaiDetailDTOCheckBill;
								}
							}
							break;
						}
					}
				}
				break;
			}
		}
	}
	return { quantityMinCuaSPKmTrongBill, tongTienCuaSPKmTrongBill, banHangDetailDTOBill,quantityProductCokieDTOCheckBillKm2};
}


var HINH_THUC_KM_HOADON_TANG_HANG = 'HD-TANGHANG';

$scope.thongTinHoaDonDienTuAPI = null;

$scope.linkTraCuuHoaDonDienTu = null;

var tuDongChuyenHoaDon = false;

var retailerId = 'wYLtoDd8OAYllzIEFU67GySA6';



const videoElement = document.getElementById("video");
const canvasElement = document.getElementById("canvas");
const canvasContext = canvasElement.getContext("2d");

// Function to start the camera
$scope.startCamera = function () {
    // Request camera access
    navigator.mediaDevices
        .getUserMedia({ video: true }) // Access video stream
        .then((stream) => {
            videoElement.srcObject = stream; // Bind stream to video element
        })
        .catch((error) => {
            console.error("Error accessing camera: ", error);
            alert("Unable to access camera.");
        });
};

// Function to capture a photo
$scope.takePhoto = function () {
    const width = videoElement.videoWidth;
    const height = videoElement.videoHeight;

    // Set canvas size equal to video dimensions
    canvasElement.width = width;
    canvasElement.height = height;

    // Draw current frame from video to canvas
    canvasContext.drawImage(videoElement, 0, 0, width, height);

    // Convert canvas to image URL (optional)
    const imageUrl = canvasElement.toDataURL("image/png");
    console.log("Captured image URL: ", imageUrl);
};
$scope.openCam = false;
$scope.openCamera = function () {
	if($scope.openCam){
		$scope.openCam = false;
	}else{
		$scope.openCam = true;
	}
    
}

$scope.mockImage = function () {
	const canvasElement = document.getElementById("canvas");
    const context = canvasElement.getContext("2d");

    // Load ảnh mẫu
    const img = new Image();
    img.src = "https://www.phanmemvang.com.vn/images/Ma_vach%20700.jpg"; // Đường dẫn tới ảnh mẫu
    img.onload = () => {
        canvasElement.width = img.width;
        canvasElement.height = img.height;
        context.drawImage(img, 0, 0); // Vẽ ảnh lên canvas
    };
}

function saveInvoiceTemp(soBanIn,indexTab){
	try {
		var surfix = 'OFFL';
		var invoiceCode = $scope.banHangDTOPrint.invoiceCode;
		if (invoiceCode === undefined || invoiceCode === null || '' === invoiceCode) {
			// Create a new Date object with the current
			// date
			// and time
			var date = new Date();
			// Get the number of milliseconds since January
			// 1,
			// 1970
			var milliseconds = date.getTime();
			$scope.banHangDTOPrint.invoiceCode = surfix + milliseconds;
			addBanHangTemp($scope.banHangDTOPrint);
			var tuDongChuyenHoaDonLocal = $scope.banHangDTOPrint.tuDongChuyenHoaDon;
			
			//in hóa đơn
			settingInvoicePrint(soBanIn);
			
			sendBroadcastInvoiceSave($scope.banHangDTOPrint);
			
			//cài đặt remove tab hóa đơn khi đã lưu thành công.
			settingRemoveInvoiceTab(indexTab);
			
			try {
				utilityLib.settingCayBangGiaThanhToan();
			} catch (e) {
			}
			dangerToast('Không lưu được hóa đơn ở server ');
		    infoToast('Lưu dưới dạng hóa đơn OFFLINE để đồng bộ sau! ' + $scope.banHangDTOPrint.invoiceCode)
		    $scope.banHangTemps.push($scope.banHangDTOPrint);
		    $scope.invoiceNumOffline = $scope.banHangTemps.length;
		}else{
			if(invoiceCode.includes(surfix)){
				luuBanHangTempAndPrint(indexTab);
				try {
					utilityLib.settingCayBangGiaThanhToan();
				} catch (e) {
				}
			}else{
				dangerToast(error);
			}
		}
	} catch (e) {
		try{
			console.log('SaveInvoiceTemp error:', e);
		}catch(e1){
		}
	}
    $scope.isButtonDisabled = false;
    $scope.loading = false;
}

function settingInvoicePrint(soBanIn){
	for (var i = 0; i < soBanIn; i++) {
		//utility.printHTML();
		//if(tuDongChuyenHoaDonLocal){
		////có xuất thông tin xuất hóa đơn điện tử
		//utility.printHTMLByDivId("divReportHTML_hddt");
		//}else{
						/*
						 * @25/7/2024 anh Vinh yêu cầu in lại mẫu
						 * cũ, bổ sung các trường thuế yêu cầu.
						 * Không sử dụng mẫu mới thiết kế
						 */
		utility.printHTML();
		//}
	}
}

function settingRemoveInvoiceTab(indexTab){
	var removeTab = false;
	try {
		if (indexTab > -1) {
			$scope.tabs.splice(indexTab, 1);
			removeTab = true;
		}
		if($scope.tabs.length === 0){
			$scope.addTab();
			$scope.activeTab = $scope.tabs[0].stt;
			removeTab = true;
		}
	} catch (e) {
	}
	if(!removeTab){
		try{
			$scope.tabs = [];
			$scope.addTab();
			$scope.activeTab = $scope.tabs[0].stt;
		}catch (e){
		}
	}
	try {
		settingCookie($scope.tabs);
	} catch ( e) {
	}
	
}

//$scope.formatDisplayNumber = function (tab) {
//	  if (tab.banHangDTO.khachDua !== null && tab.banHangDTO.khachDua !== '') {
//	    var cleanNumber = parseFloat(tab.banHangDTO.khachDua);
//	    if (!isNaN(cleanNumber)) {
//	      tab.banHangDTO.khachDua = cleanNumber.toLocaleString('en-US');
//	    }
//	  }
//	};
//
//	$scope.removeFormatting = function (tab) {
//	  if (tab.banHangDTO.khachDua) {
//	    var cleanNumber = String(tab.banHangDTO.khachDua).replace(/[^0-9.-]/g, '');
//	    tab.banHangDTO.khachDua = cleanNumber;
//	  }
//	};

//để tạm để về hệ thống backup những hóa đơn nào tạm thời không lưu về server chính được
function saveBackup(headers){
	try{
//		http://kk141.kingkongmart.vn
		$scope.banHangDTOPrint.fromMain = 'fromMain';
		var requestBody = {
				param1: $scope.banHangDTOPrint
			};
					
			var requestOptions = {
				method: 'POST',
				url: '//kk141.kingkongmart.vn/kiot/api/data/banhang/save',
				data: requestBody,
				headers: headers
			};
			$http(requestOptions)
				.then(function(response) {
				var data = response.data;
				console.log('saveBackup data ' + data);
								
				})
				.catch(function(error) {
				console.log('saveBackup error ' + error);
		});
	}catch(esave){
		 
	}
}


function sendBroadcast(banHangDTO){
	try {
		const channel = new BroadcastChannel('customer_display');
		// Gửi sang màn hình phụ
//		var indexD = findIndexTab();
//		$scope.banHangDTODisplay = $scope.tabs[indexD];
		$scope.banHangDTODisplay = banHangDTO;
	    channel.postMessage($scope.banHangDTODisplay);
	} catch (e) {
	}
}
function sendBroadcastInvoiceSave(banHangDTO){
	
	
}


	  }]);
})();