class ChuongTrinhKhuyenMai {
    constructor(
        id,
        code,
        name,
        khuyenMaiNote,
        quantityKMTotal,
        productDTO8sTang,
        choose,
        hinhThucKhuyenMaiName,
        hinhThucKhuyenMaiDetailName,
        hangTangKhongNhanSoLuong,
        hinhThucKhuyenMaiDetailCode,
        chuongTrinhKhuyenMaiDetailId,
        tongTienHang,
        gioiHanSoLuongKhuyenMai,
        soLuongDaKM,
        soLuongToiDaKM
    ) {
        this.id = id;
        this.code = code;
        this.name = name;
        this.khuyenMaiNote = khuyenMaiNote;
        this.quantityKMTotal = quantityKMTotal;
        this.productDTO8sTang = productDTO8sTang;
        this.choose = choose;
        this.hinhThucKhuyenMaiName = hinhThucKhuyenMaiName;
        this.hinhThucKhuyenMaiDetailName = hinhThucKhuyenMaiDetailName;
        this.hangTangKhongNhanSoLuong = hangTangKhongNhanSoLuong;
        this.hinhThucKhuyenMaiDetailCode = hinhThucKhuyenMaiDetailCode;
        this.chuongTrinhKhuyenMaiDetailId = chuongTrinhKhuyenMaiDetailId;
        this.tongTienHang = tongTienHang;
        this.gioiHanSoLuongKhuyenMai = gioiHanSoLuongKhuyenMai;
        this.soLuongDaKM = soLuongDaKM;
        this.soLuongToiDaKM = soLuongToiDaKM;
    }
    
    searchChuongTrinhKhuyenMaiHangHoa(chuongTrinhKhuyenMaiDetailDTOsMain, codeKiotMua, categoryIdMua){
    	var now = new Date();
		var currentHour = now.getHours();
    	var chuongTrinhKhuyenMaiDetailDTOs = [];
    	for (var i = 0; i < chuongTrinhKhuyenMaiDetailDTOsMain.length; i++) {
			var chuongTrinhKhuyenMaiDetail = chuongTrinhKhuyenMaiDetailDTOsMain[i];
			if((chuongTrinhKhuyenMaiDetail.productCodekiotStrMua !== undefined && chuongTrinhKhuyenMaiDetail.productCodekiotStrMua.includes(','+codeKiotMua+',')) || 
					(chuongTrinhKhuyenMaiDetail.categoryIdStrMuaAll !== undefined && chuongTrinhKhuyenMaiDetail.categoryIdStrMuaAll.includes(','+categoryIdMua+','))){
//(chuongTrinhKhuyenMaiDetail.soLuongMuaDTOJson !== undefined &&
//chuongTrinhKhuyenMaiDetail.soLuongMuaDTOJson !== null)
				var startDate = utilityLib.convertStringToDateTime(chuongTrinhKhuyenMaiDetail.startDate);
				var endDate = utilityLib.convertStringToDateTime(chuongTrinhKhuyenMaiDetail.endDate);
				if (now >= startDate && now <= endDate) {
					if(chuongTrinhKhuyenMaiDetail.gioStr === undefined 
							|| chuongTrinhKhuyenMaiDetail.gioStr === null 
							|| chuongTrinhKhuyenMaiDetail.gioStr.includes(',' + currentHour + ',')){
						
						if('Hóa đơn' === chuongTrinhKhuyenMaiDetail.hinhThucKhuyenMaiName){
							continue;
						}
						
						
						// kiểm tra đối tượng khách hàng
//var doiTuongKhachHangsJson = chuongTrinhKhuyenMaiDetail.doiTuongKhachHangs;
//var checkAddCTKM = false;
//if(doiTuongKhachHangsJson === undefined || doiTuongKhachHangsJson === null ||
//doiTuongKhachHangsJson === ''){
//checkAddCTKM = true;
//}else{
//var doiTuongKhachHangArr = JSON.parse(doiTuongKhachHangsJson);
//for (var j = 0; j < doiTuongKhachHangArr.length; j++) {
//var doiTuongKhachHang = doiTuongKhachHangArr[j];
//if(doiTuongKhachHang.doiTuongKhachHangCode === ){
//									
//}
//var soLuongKhuyenMai = soLuongMuaDTO2.soLuong;
//if (quantityMua >= soLuongKhuyenMai) {
//if (soLuongMaxTemp < soLuongKhuyenMai) {
//soLuongMaxTemp = soLuongKhuyenMai;
//soLuongMuaDTO = soLuongMuaDTO2;
//}
//}
//}
//}
						
//if(checkAddCTKM){
							chuongTrinhKhuyenMaiDetailDTOs.push(chuongTrinhKhuyenMaiDetail);
//}
						
					}
				}
			}
		}
    	return {chuongTrinhKhuyenMaiDetailDTOs};
    }
}
