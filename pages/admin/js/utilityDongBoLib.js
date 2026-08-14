var utilityLib = function() {
	return {
		getCookie : function(name) {
			var cookieValue = null;
			var cookies = document.cookie.split(";");
			for (var i = 0; i < cookies.length; i++) {
				var cookie = cookies[i].trim();
				if (cookie.startsWith(name + "=")) {
					cookieValue = cookie.substring(name.length + 1);
					break;
				}
			}
			return cookieValue;
		},
		showDialog : function() {
			var dialog = document.getElementById('myDialog');
			dialog.showModal();
		},
		closeDialog : function() {
			var dialog = document.getElementById('myDialog');
			dialog.close();
		},
		findAccount : function() {
			var cookieAccount = utilityLib.getCookie('session_accountadmin');
			if (cookieAccount !== undefined && cookieAccount !== null) {
				var trimmedStr = cookieAccount.replace(/^"|"$/g, '');
				var decodedString = atob(trimmedStr);
				var account = JSON.parse(decodedString);
				return account;
			}
		},
		formatNumber : function(number) {
			try {
				const
				formattedNumber = number.toLocaleString('en-US', {
					style : 'decimal',
					minimumFractionDigits : 0,
					maximumFractionDigits : 2,
					useGrouping : true,
				});
				return formattedNumber;
			} catch (e) {
				return 0;
			}
		},
		convertStringToDateTime : function(dateString) {
			var dateParts = dateString.split(" ");
			var date = dateParts[0].split("/");
			var time = dateParts[1].split(":");
			var dateResult = new Date(date[2], date[1] - 1, date[0], time[0],
					time[1]);
			return dateResult;
		},
		convertDateToString : function(date) {
			var day = date.getDate();
		    var month = date.getMonth() + 1; // Months are zero-based
		    var year = date.getFullYear();

		    // Add leading zero if day or month is a single digit
		    day = (day < 10) ? '0' + day : day;
		    month = (month < 10) ? '0' + month : month;

		    return day + '/' + month + '/' + year;
		}
		,
		sendCayBanGia : function(title, msg) {
			try {
				var me = this;
				var xhr = new XMLHttpRequest();
				xhr.open('GET',
						'https://localhost:8888/PoleService/DisplayPOLE?title='
								+ title + '&msg=' + msg + '', true);
				xhr.onreadystatechange = function() {
					if (xhr.readyState === 4 && xhr.status === 200) {
						var data = JSON.parse(xhr.responseText);
						console.log(data);
					} else if (xhr.readyState === 4) {
						console.error('Error:', xhr.status);
					}
				};
				xhr.send();
			} catch (e) {
			}
		},
		settingCayBangGia : function(quantity1, price1,
				productCokieDTOAddOrderTemp) {
			var tenHang = productCokieDTOAddOrderTemp.tenhang;
			tenHang = convertViToEn(tenHang).toUpperCase();
			var title = tenHang;
			var tenHangLength = tenHang.length;
			if (tenHangLength >= 18) {
				title = tenHang.substring(0, 18);
			}
			var msg = utilityLib.formatNumber(quantity1) + ' x '
					+ utilityLib.formatNumber(price1) + ' VND';
			setTimeout(function() {
				utilityLib.sendCayBanGia(title, msg);
			}, 100);
		},
		sendCayBanGiaTienThuaTraKhach : function(banHangDTO) {
			var tienThuaTraKhachMain = banHangDTO.tienThua;
			var title = "TIEN THUA TRA KHACH";
			var msg = utilityLib.formatNumber(tienThuaTraKhachMain) + " VND";
			utilityLib.sendCayBanGia(title, msg);
		},
		sendCayBanGiaKhachThanhToan : function(banHangDTO) {
			var khachThanhToanMain = banHangDTO.khachDua;
			if (khachThanhToanMain != 0) {
				var title = "KHACH THANH TOAN";
				var msg = utilityLib.formatNumber(khachThanhToanMain) + " VND";
				utilityLib.sendCayBanGia(title, msg);
			}
		},
		settingCayBangGiaCanTT : function(banHangDTO) {
			var canTra = banHangDTO.canTra;
			var title = "KHACH CAN TRA";
			var msg = utilityLib.formatNumber(canTra);
			setTimeout(function() {
				utilityLib.sendCayBanGia(title, msg);
			}, 450);
		},
		settingCayBangGiaKhachTT : function(banHangDTO) {
			var khachThanhToanMain = banHangDTO.khachDua;
			if (khachThanhToanMain != 0) {
				setTimeout(function() {
					utilityLib.sendCayBanGiaKhachThanhToan(banHangDTO);
				}, 700);
				setTimeout(function() {
					utilityLib.sendCayBanGiaTienThuaTraKhach(banHangDTO);
				}, 950);
			}
		},
		settingCayBangGiaThanhToan : function() {
			setTimeout(function() {
				utilityLib.sendCayBanGia('CAM ON QUY KHACH!', 'THANK YOU!');
			}, 700);
			setTimeout(function() {
				utilityLib.sendCayBanGia('XIN CHAO QUY KHACH!', 'WELCOME!');
			}, 950);
		},
		findToken : function() {
			var token = utilityLib.getCookie('klT');
			return token;
		},
		findTokenResources : function() {
			var token = utilityLib.getCookie('klrtk');
			return token;
		},
		findAccountId : function() {
			var id = utilityLib.getCookie('klI');
			return id;
		},
		getActionClose : function(){
			return 'close';
		},
		dialogErrMsg : function(msg){
			$('#dlg_open_khongtimthaysanpham .modal-body .modal-title').html(msg);
			$('#dlg_open_khongtimthaysanpham').modal('show');
		},
		dialogKhongThuocBangGiaMsg : function(msg){
			$('#dlg_open_khongthuocbanggia .modal-body .modal-title').html(msg);
			$('#dlg_open_khongthuocbanggia').modal('show');
		},
		findSecurityCode : function() {
			var securityCode = utilityLib.getCookie('hdkl');
			return securityCode;
		},
		convertStringToObject : function(str){
			var object = null;
			try {
				if(str !== undefined && str !== null && str !== '' && str !== 'null'){
					var strJson = JSON.parse(str);
					object = strJson;
				}
			} catch (e) {
			}
			return object;
		},
		caiDatChuongTrinhKhuyenMaiIdMaxTongTienHangHDMaxTongTienHangHDMaxArray : function(chuongTrinhKhuyenMaiDetailDTOsMain,tongTienHangHD,tongTienCuaSPKmTrongBill2){
			var chuongTrinhKhuyenMaiIdMax = 0;
			var tongTienHangHDMax = 0;
			var tongTienHangHDMaxArray = [];
			chuongTrinhKhuyenMaiDetailDTOsMain.forEach(detail => {
				var chuongTrinhKhuyenMaiIdKm = detail.chuongTrinhKhuyenMaiId;
			    var tongTienHangKM = detail.tongTienHang;
			    var tongTienHangHDSoSanh = tongTienHangHD;
			    if (tongTienHangHD < tongTienHangKM) {
			    	tongTienHangHDSoSanh = tongTienHangHD + tongTienCuaSPKmTrongBill2;
			    }
			    if (tongTienHangHDSoSanh >= tongTienHangKM) {
			    	if (tongTienHangHDMax <= tongTienHangKM || chuongTrinhKhuyenMaiIdMax !== chuongTrinhKhuyenMaiIdKm) {
			    		if (chuongTrinhKhuyenMaiIdMax === chuongTrinhKhuyenMaiIdKm) {
			    			// Remove the previous max value for the same
							// chuongTrinhKhuyenMaiId
			                let indexRemove = tongTienHangHDMaxArray.indexOf(tongTienHangHDMax);
			                if (indexRemove !== -1) {
			                    tongTienHangHDMaxArray.splice(indexRemove, 1);
			                }
			    		}
			    		chuongTrinhKhuyenMaiIdMax = chuongTrinhKhuyenMaiIdKm;
			            tongTienHangHDMax = tongTienHangKM;
			            tongTienHangHDMaxArray.push(tongTienHangKM);
			    	}
			    }
			});
			return {chuongTrinhKhuyenMaiIdMax,tongTienHangHDMax,tongTienHangHDMaxArray};
		},
		capNhatSanPhamKmHDVaoDonHang : function(banHangDetailDTOBillTemp,banHangDTO){
			var banHangDetailDTOsUpdate = banHangDTO.banHangDetailDTOs;
			if (banHangDetailDTOBillTemp !== undefined && banHangDetailDTOBillTemp !== null && banHangDetailDTOBillTemp.length > 0) {
			    for (let i = 0; i < banHangDetailDTOBillTemp.length; i++) {
			        let banHangDetailDTOTemp = banHangDetailDTOBillTemp[i];
			        let found = false;

			        for (let j = 0; j < banHangDetailDTOsUpdate.length; j++) {
			            if (banHangDetailDTOTemp.productCokieDTO.codekiot === banHangDetailDTOsUpdate[j].productCokieDTO.codekiot) {
			            	var quantityUpdate = banHangDetailDTOTemp.quantity + banHangDetailDTOsUpdate[j].quantity;
			            	banHangDetailDTOTemp.quantity = quantityUpdate;
			            	banHangDetailDTOTemp.total = quantityUpdate * banHangDetailDTOTemp.price;
			                // Update banHangDTO.banHangDetailDTOs
			            	banHangDetailDTOsUpdate[j] = {
			                    ...banHangDetailDTOsUpdate[j],
			                    ...banHangDetailDTOTemp
			                };
			                found = true;
			                break;
			            }
			        }

			        // If not found, add to banHangDTO.banHangDetailDTOs
			        if (!found) {
			        	banHangDetailDTOsUpdate.push(banHangDetailDTOTemp);
			        }
			    }
			}
			return {banHangDetailDTOsUpdate};
		},
		tinhQuantityMinTrongBill : function(quantityBanHangDetailDTOBill,priceBanHangDetailDTOBill,totalBillTruKm,totalCTKM){
			var quantityMinCuaSPKmTrongBill = 0;
			var tongKM = 0;
			for (var i = quantityBanHangDetailDTOBill; i > 0; i--) {
				tongKM = totalBillTruKm + (i * priceBanHangDetailDTOBill);
				if(tongKM >= totalCTKM){
					quantityMinCuaSPKmTrongBill = i;
				}else{
					break;
				}
			}
			return {quantityMinCuaSPKmTrongBill};
		},
		tinhToanTienKmHDTrongBill : function(banHangDTO){
			var tongTienKhuyenMaiHD = 0;
			var tongSoLuongKhuyenMaiHD = 0;
			var banHangKhuyenMaiDTOHDTinhLaiArr = banHangDTO.banHangKhuyenMaiDTOHD;
			if(banHangKhuyenMaiDTOHDTinhLaiArr !== undefined && banHangKhuyenMaiDTOHDTinhLaiArr !== null 
					&& banHangKhuyenMaiDTOHDTinhLaiArr.length > 0){
				for(var i = 0;i<banHangKhuyenMaiDTOHDTinhLaiArr.length;i++){
					var banHangKhuyenMaiDTOHDTinhLai = banHangKhuyenMaiDTOHDTinhLaiArr[i];
					var banHangKhuyenMaiDetailDTOsTinhLai = banHangKhuyenMaiDTOHDTinhLai.banHangKhuyenMaiDetailDTOs;
					if(banHangKhuyenMaiDetailDTOsTinhLai !== undefined && banHangKhuyenMaiDetailDTOsTinhLai !== null){
						for (var j = 0; j < banHangKhuyenMaiDetailDTOsTinhLai.length; j++) {
							var banHangKhuyenMaiDetailDTO = banHangKhuyenMaiDetailDTOsTinhLai[j];
							tongTienKhuyenMaiHD += banHangKhuyenMaiDetailDTO.total;
							tongSoLuongKhuyenMaiHD += banHangKhuyenMaiDetailDTO.quantity;
						}
					}
				}
			}
			return {tongTienKhuyenMaiHD,tongSoLuongKhuyenMaiHD};
		},
		addBanHangDetailDTOWhenChooseCTKMHD : function(banHangKhuyenMaiDTOHD,banHangDTO){
			var banHangKhuyenMaiDetailDTOsCheckInBill = banHangKhuyenMaiDTOHD.banHangKhuyenMaiDetailDTOs;
			for (var i = 0; i < banHangKhuyenMaiDetailDTOsCheckInBill.length; i++) {
				var banHangKhuyenMaiDetailDTOCheckBill = banHangKhuyenMaiDetailDTOsCheckInBill[i];
				var productCokieDTOCheckBillKm = banHangKhuyenMaiDetailDTOCheckBill.productCokieDTO;
				var productCodeKiotKm = productCokieDTOCheckBillKm.codekiot;
				var quantityBanHangKhuyenMaiDetailDTOsCheckInBill = banHangKhuyenMaiDetailDTOCheckBill.quantity;
				var banHangDetailDTOCheckInBill = banHangDTO.banHangDetailDTOs.find(item => productCodeKiotKm === item.productCokieDTO.codekiot);
				if(banHangDetailDTOCheckInBill !== undefined && banHangDetailDTOCheckInBill !== null){
					var quantityBanHangDetailDTOCheckInBill = banHangDetailDTOCheckInBill.quantity + quantityBanHangKhuyenMaiDetailDTOsCheckInBill;
					banHangDetailDTOCheckInBill.quantity = quantityBanHangDetailDTOCheckInBill;
					banHangDetailDTOCheckInBill.total = quantityBanHangDetailDTOCheckInBill * banHangDetailDTOCheckInBill.price;
					// cập nhật lại sản phẩm km trong đơn hàng
					const index = banHangDTO.banHangDetailDTOs.findIndex(bill => bill.productCokieDTO.codekiot === banHangDetailDTOCheckInBill.productCokieDTO.codekiot);
					if (index !== -1) {
						banHangDTO.banHangDetailDTOs.splice(index, 1, { ...banHangDTO.banHangDetailDTOs[index], ...banHangDetailDTOCheckInBill });
					}
				}else{
					var sttMax = 0;
					if(banHangDTO.banHangDetailDTOs.length > 0){
						sttMax = banHangDTO.banHangDetailDTOs[0].stt;
					}
					// lấy ra số tt lớn nhất
				  	sttMax = sttMax + 1;
					var banHangDetailDTOAdd = utilityLib.settingBanHangDetailDTOByProductDTO(productCokieDTOCheckBillKm,quantityBanHangKhuyenMaiDetailDTOsCheckInBill
							,banHangKhuyenMaiDetailDTOCheckBill.unitPrice,sttMax);
					banHangDTO.banHangDetailDTOs.push(banHangDetailDTOAdd);
				}
			}
			return {banHangDTO};
		},
		findKiotResource : function() {
			var cookieKR = utilityLib.getCookie('klr');
			if (cookieKR !== undefined && cookieKR !== null) {
				var trimmedStr = cookieKR.replace(/^"|"$/g, '');
				return trimmedStr;
			}else{
				return null;
			}
		},
		settingBanHangDetailDTOByProductDTO : function(productDTO,quantity,giaBan,sttMax){
			productDTO = utilityLib.settingProductDTO6SanPhamCungLoai(productDTO);
			var banHangDetailDTO = new BanHangDetailDTO(0,productDTO,quantity,giaBan,
			        0,0,giaBan,utilityLib.roundCus(quantity * giaBan, 0),'vnd',0,sttMax,
			        false,false,[],null
			);
			return banHangDetailDTO;
		},
		settingProductDTO6SanPhamCungLoai : function(item){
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
		},
		roundCus : function(num,decimalPlaces){
			var rounded = Number(num.toFixed(decimalPlaces));
	  		return rounded;
		},
		checkDataExists : function(data){
			var exists = false;
			if(data !== undefined && data !== null && data !== '' && data !== 'null'){
				exists = true;
			}
			return exists;
		},
		settingTongTienChietKhauStr : function(tongTienChietKhauSP){
			return "Đã giảm " + utilityLib.formatNumber(tongTienChietKhauSP) + " đồng tương ứng 20% mức tỷ lệ % để tính thuế giá trị gia tăng theo Nghị quyết số 142/2024/QH15";
		},
		generateUUID :function(){
			// Random values và thời gian
			const randomValues = crypto.getRandomValues(new Uint32Array(2));
			
			return (
				    (new Date().getTime() + performance.now()).toString(16) +
				    '-' +
				    randomValues[0].toString(16) +
				    '-' +
				    randomValues[1].toString(16)
			);
		},
		findKiotResourceMain : function() {
			var cookieKR = utilityLib.getCookie('klrm');
			if (cookieKR !== undefined && cookieKR !== null) {
				var trimmedStr = cookieKR.replace(/^"|"$/g, '');
				return trimmedStr;
			}else{
				return null;
			}
		}
	};
}();