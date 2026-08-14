q$ = jQuery;
/*q$(document)
		.ready(
				function() {
					$('body').on('mousedown', '.ui-autocomplete-panel',
							function(event) {
								event.stopImmediatePropagation();
							});
					q$('.nav-link')
							.click(
									function(e) {
										let protocol = location.protocol;
										let slashes = protocol.concat("//");
										let port = window.location.port;
										let host = slashes.concat(
												window.location.hostname)
												.concat(':').concat(port)
												.concat('/kiot/api/');
										let paramStr = q$.param({
											cm : "ping",
											dt : "{}"
										})
										utility
												.doPostConnection(
														host + "banhang?"
																+ paramStr,
														"",
														"get",
														function() {
															// console.log(e.target.href);
															window.location.href = e.target.href;
															// processData.showDialogOffline();

														},
														function() {
															let r = confirm("Không có kết nối đến server bạn có muốn chuyển sang chế độ offline không, bấm Ok để chuyển qua chế độ offline.");
															if (r == true) {
																processData
																		.showDialogOffline();
																return false;
															}
														})
										e.preventDefault();
									});
					q$('#backhomeId')
							.click(
									function(e) {

										let protocol = location.protocol;
										let slashes = protocol.concat("//");
										let port = window.location.port;
										let host = slashes.concat(
												window.location.hostname)
												.concat(':').concat(port)
												.concat('/kiot/api/');
										let paramStr = q$.param({
											cm : "ping",
											dt : "{}"
										})
										utility
												.doPostConnection(
														host + "banhang?"
																+ paramStr,
														"",
														"get",
														function() {

														},
														function() {
															var r = confirm("Không có kết nối đến server bạn có muốn chuyển sang chế độ offline không!");
															if (r == true) {

																processData
																		.showDialogOffline();
																return false;
															}
														})
										e.preventDefault();
									});

				});*/

var utility = function() {
	return {
		/*doPostAction : function(url, data1, method, callbackFunc) {
			q$
					.ajax({
						url : url,
						type : method, // chọn phương thức gửi là post
						dataType : "text", // dữ liệu trả về dạng text
						data : data1,
						contentType : 'application/x-www-form-urlencoded; charset=UTF-8',
						success : callbackFunc
					// Sau khi gửi và kết quả trả về thành công thì gán nội dung
					// trả về
					// đó vào thẻ div có id = re
					});
		},
		doPostConnection : function(url, data1, method, callBackSuccessFunc,
				callBackErrorFunc) {
			$.ajax({
				url : url,
				type : method, // chọn phương thức gửi là post
				dataType : "text", // dữ liệu trả về dạng text
				data : data1,
				success : callBackSuccessFunc,
				error : callBackErrorFunc
			});
		},*/
		setCookie : function(cname, cvalue, exdays) {
			var d = new Date();
			d.setTime(d.getTime() + (exdays * 24 * 60 * 60 * 1000));
			var expires = "expires=" + d.toGMTString();
			document.cookie = cname + "=" + cvalue + ";" + expires
					+ ";path=/delivery";
			return;
		},
		getCookie : function(cname) {
			var name = cname + "=";
			var decodedCookie = decodeURIComponent(document.cookie);
			var ca = decodedCookie.split(';');
			for (var i = 0; i < ca.length; i++) {
				var c = ca[i];
				while (c.charAt(0) == ' ') {
					c = c.substring(1);
				}
				if (c.indexOf(name) == 0) {
					return c.substring(name.length, c.length);
				}
			}
			return "";
		},
		checkCookie : function(cname) {
			var user = utility.getCookie(cname);
			if (user != "") {
				return 0;
			} else {
				utility.setCookie("language", "vn", 30);
			}
		},
		innerHTMLElement : function(ctext, cid) {
			q$(cid).html(ctext);
		},
		clickFunction : function(id) {
			document.getElementById(id).click();
		},
		customFilter : function(itemLabel, filterValue) {
			itemLabel_create = itemLabel.replace(
					/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a").replace(/\ /g,
					'-').replace(/đ/g, "d").replace(/đ/g, "d").replace(
					/ỳ|ý|ỵ|ỷ|ỹ/g, "y").replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u")
					.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ.+/g, "o")
					.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ.+/g, "e").replace(
							/ì|í|ị|ỉ|ĩ/g, "i");
			filterValue_create = filterValue.replace(
					/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a").replace(/\ /g,
					'-').replace(/đ/g, "d").replace(/đ/g, "d").replace(
					/ỳ|ý|ỵ|ỷ|ỹ/g, "y").replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u")
					.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ.+/g, "o")
					.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ.+/g, "e").replace(
							/ì|í|ị|ỉ|ĩ/g, "i");
			var result = itemLabel_create.search(filterValue_create);
			if (result == -1) {
				return false;
			} else {
				return true;
			}
		},printPDF:function(base64){
	        var contentType = 'application/pdf';
		    var b64toBlob = (b64Data, contentType='', sliceSize=512) => {
		    	var byteCharacters = atob(b64Data);
		    	var byteArrays = [];

		    	  for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
		    		  var slice = byteCharacters.slice(offset, offset + sliceSize);

		    		var byteNumbers = new Array(slice.length);
		    	    for (let i = 0; i < slice.length; i++) {
		    	      byteNumbers[i] = slice.charCodeAt(i);
		    	    }

		    	    var byteArray = new Uint8Array(byteNumbers);
		    	    byteArrays.push(byteArray);
		    	  }
		    	    
		    	  var blob = new Blob(byteArrays, {type: contentType});
		    	  return blob;
		    }
		    var blob = b64toBlob(base64, contentType);
		    var blobUrl = URL.createObjectURL(blob);
		    printJS(blobUrl)
		},printHTML:function(){
			setTimeout(function () {
		           var contents = $("#divReportHTML").html();
		           var frame1 = document.createElement('iframe');
		           frame1.name = "frame1";
		           frame1.style.position = "absolute";
		           frame1.style.top = "-1000000px";
		           document.body.appendChild(frame1);
		           var frameDoc = frame1.contentWindow ? frame1.contentWindow : frame1.contentDocument.document ? frame1.contentDocument.document : frame1.contentDocument;
		           frameDoc.document.open();
		           frameDoc.document.write('<html><head><title>&nbsp</title><style type="text/css" media="print">@page{size:  auto; margin: 10mm 3mm 0mm 3mm; }html{ margin:10px 3px 0px 3px;}body{margin: 0mm 5mm 0mm 5mm; }</style>');

		           frameDoc.document.write('</head><body>');
		           frameDoc.document.write(contents);
		           frameDoc.document.write('</body></html>');
		           frameDoc.document.close();
		           window.frames["frame1"].focus();
		           window.frames["frame1"].print();
//		           frame1.focus();
//		           window.frames.frame1.print();
		           setTimeout(function () {
		        	   document.body.removeChild(frame1);
		        	   console.log('document.body.removeChild frame1');
		             },2500);
				},200);
		        return false;
		},printHTMLTraHang:function(){
			setTimeout(function () {
		           var contents = $("#divReportHTML_traHang").html();
		           var frame1 = document.createElement('iframe');
		           frame1.name = "frame1";
		           frame1.style.position = "absolute";
		           frame1.style.top = "-1000000px";
		           document.body.appendChild(frame1);
		           var frameDoc = frame1.contentWindow ? frame1.contentWindow : frame1.contentDocument.document ? frame1.contentDocument.document : frame1.contentDocument;
		           frameDoc.document.open();
		           frameDoc.document.write('<html><head><title>&nbsp</title><style type="text/css" media="print">@page{size:  auto; margin: 10mm 3mm 0mm 3mm; }html{ margin:10px 3px 0px 3px;}body{margin: 0mm 5mm 0mm 5mm; }</style>');

		           frameDoc.document.write('</head><body>');
		           frameDoc.document.write(contents);
		           frameDoc.document.write('</body></html>');
		           frameDoc.document.close();
		           window.frames["frame1"].focus();
		           window.frames["frame1"].print();
		           document.body.removeChild(frame1);
				},0);
		        return false;
		},printHTML3Nhan:function(){
			setTimeout(function () {
		           var contents = $("#divReportHTML_3Nhan").html();
		           var frame1 = document.createElement('iframe');
		           frame1.name = "frame1";
		           frame1.style.position = "absolute";
		           frame1.style.top = "-1000000px";
		           document.body.appendChild(frame1);
		           var frameDoc = frame1.contentWindow ? frame1.contentWindow : frame1.contentDocument.document ? frame1.contentDocument.document : frame1.contentDocument;
		           frameDoc.document.open();
		           frameDoc.document.write('<html><head><title>&nbsp</title><style type="text/css" media="print">@page{size:  auto; margin: 10mm 3mm 0mm 3mm; }html{ margin:10px 3px 0px 3px;}body{margin: 0mm 5mm 0mm 5mm; }</style>');

		           frameDoc.document.write('</head><body>');
		           frameDoc.document.write(contents);
		           frameDoc.document.write('</body></html>');
		           frameDoc.document.close();
		           window.frames["frame1"].focus();
		           window.frames["frame1"].print();
		           document.body.removeChild(frame1);
				},0);
		        return false;
		},printHTMLPhieuThu:function(){
			setTimeout(function () {
		           var contents = $("#divReportHTML_phieuThu").html();
		           var frame1 = document.createElement('iframe');
		           frame1.name = "frame1";
		           frame1.style.position = "absolute";
		           frame1.style.top = "-1000000px";
		           document.body.appendChild(frame1);
		           var frameDoc = frame1.contentWindow ? frame1.contentWindow : frame1.contentDocument.document ? frame1.contentDocument.document : frame1.contentDocument;
		           frameDoc.document.open();
		           frameDoc.document.write('<html><head><title>&nbsp</title><style type="text/css" media="print">@page{size:  auto; margin: 10mm 3mm 0mm 3mm; }html{ margin:10px 3px 0px 3px;}body{margin: 0mm 5mm 0mm 5mm; }</style>');

		           frameDoc.document.write('</head><body>');
		           frameDoc.document.write(contents);
		           frameDoc.document.write('</body></html>');
		           frameDoc.document.close();
		           window.frames["frame1"].focus();
		           window.frames["frame1"].print();
		           document.body.removeChild(frame1);
				},0);
		        return false;
		},printHTMLByDivId:function(divId){
			setTimeout(function () {
				//divReportHTML
				   var divIdResult = "#"+ divId;
		           var contents = $(divIdResult).html();
		           var frame1 = document.createElement('iframe');
		           frame1.name = "frame1";
		           frame1.style.position = "absolute";
		           frame1.style.top = "-1000000px";
		           document.body.appendChild(frame1);
		           var frameDoc = frame1.contentWindow ? frame1.contentWindow : frame1.contentDocument.document ? frame1.contentDocument.document : frame1.contentDocument;
		           frameDoc.document.open();
		           frameDoc.document.write('<html><head><title>&nbsp</title><style type="text/css" media="print">@page{size:  auto; margin: 10mm 3mm 0mm 3mm; }html{ margin:10px 3px 0px 3px;}body{margin: 0mm 5mm 0mm 5mm; }</style>');

		           frameDoc.document.write('</head><body>');
		           frameDoc.document.write(contents);
		           frameDoc.document.write('</body></html>');
		           frameDoc.document.close();
		           window.frames["frame1"].focus();
		           window.frames["frame1"].print();
//		           frame1.focus();
//		           window.frames.frame1.print();
		           setTimeout(function () {
		        	   document.body.removeChild(frame1);
		             },500);
				},0);
		        return false;
		}
		
	};
}();

/*var processData = function() {
	return {
		showDialogOffline : function() {
			q$('#myModalOffline').modal({
				backdrop : 'static'
			});

			q$('#myModalOffline .modal-dialog').draggable({
				handle : ".modal-header,.modal-content"
			});
		},
		offline : function() {
			document.getElementById("contentOnline").style.display = "none";
			document.getElementById("contentOffline").style.display = "block";
		},
		closeDialogOffline : function() {
			q$("#myModalOffline").modal("hide");
		},checkConnect:function(){
			let protocol = location.protocol;
			let slashes = protocol.concat("//");
			let port=window.location.port;
			let host = slashes.concat(window.location.hostname).concat(':').concat(port).concat('/kiot/api/');
			let paramStr=q$.param({cm:"ping", dt:"{}"});
			utility.doPostConnection(host+"banhang?"+paramStr,"","get", function() {
			}, function() {
				let r = confirm("Không có kết nối đến server bạn có muốn chuyển sang chế độ offline không!");
				   if (r == true) {
						processData.showDialogOffline();
						return false;
				   } 
			})
		}
	}
}();*/
