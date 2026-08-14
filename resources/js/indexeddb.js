var db;
var host;
function deleteDB(){
	var dbName = 'kiotlix';

	var request = window.indexedDB.deleteDatabase(dbName);

	request.onsuccess = function() {
	  console.log('IndexedDB database deleted successfully.');
	};

	request.onerror = function(event) {
	  console.log('Error deleting IndexedDB database:', event.target.error);
	};

	request.onblocked = function() {
	  console.log('Cannot delete IndexedDB database because it is open in another tab.');
	};
}
function openDB() {
	var request = window.indexedDB.open("kiotlix", 2);

	request.onerror = function(event) {
		console.log("Failed to open database");
	};

	request.onsuccess = function(event) {
		db = event.target.result;
		console.log("Database opened");
	};

	request.onupgradeneeded = function(event) {
		var db = event.target.result;
		var store = db.createObjectStore("productlix", {
			keyPath : "id"
		});
		store.createIndex("codekiot", "codekiot", {
			unique : false
		});
		store.createIndex("tenhang", "tenhang", {
			unique : false
		});
		//chi nhánh
		var storeCate = db.createObjectStore("categoryinventory", {
			keyPath : "id"
		});
		storeCate.createIndex("branchId", "branchId", {
			unique : false
		});
		//account
		var storeAccount = db.createObjectStore("account", {
			keyPath : "accountId"
		});
		storeAccount.createIndex("memberId", "memberId", {
			unique : false
		});
		storeAccount.createIndex("userName", "userName", {
			unique : false
		});
		storeAccount.createIndex("memberCode", "memberCode", {
			unique : false
		});
		//pricebook
		var storePriceBook = db.createObjectStore("priceBook", {
			keyPath : "id"
		});
		storePriceBook.createIndex("pricebookKiotId", "pricebookKiotId", {
			unique : false
		});
		//customer
		var storeCustomer = db.createObjectStore("customer", {
			keyPath : "id"
		});
		storeCustomer.createIndex("code", "code", {
			unique : false
		});
		storeCustomer.createIndex("phone", "phone", {
			unique : false
		});
		var storeLoaiThanhToan = db.createObjectStore("loaiThanhToan", {
			keyPath : "id"
		});
		storeLoaiThanhToan.createIndex("code", "code", {
			unique : false
		});
		var storeTab = db.createObjectStore("tab", {
			keyPath : "stt"
		});
		//bảng này để đưa ra những chương trình khuyến mãi theo nhóm
		var storeChuongTrinhKmd = db.createObjectStore("chuongTrinhKhuyenMaiDetail", {
			keyPath : "id"
		});
		var storeChuongTrinhKm = db.createObjectStore("chuongTrinhKhuyenMai", {
			keyPath : "id"
		});
		storeChuongTrinhKm.createIndex("code", "code", {
			unique : false
		});
		
		//bảng này để lưu hóa đơn tạm khi lưu không dc ở server
		var storeBanHangTemp = db.createObjectStore("banHangTemp", {
			keyPath : "invoiceCode"
		});
		//pricebookdetail
		var storePriceBookDetail = db.createObjectStore("priceBookDetail", {
			keyPath : "id"
		});
		storePriceBookDetail.createIndex("productCode", "productCode", {
			unique : false
		});
		
		storePriceBookDetail.createIndex("pricebook_id", "pricebook_id", {
			unique : false
		});
		
		/* store.createIndex("age", "age", { unique: false }); */
	};
	var protocol = location.protocol;
	var slashes = protocol.concat("//");
	var port = window.location.port;
	host = slashes.concat(window.location.hostname).concat(':')
			.concat(port).concat('/kiot/api/');
}

function addProductLix(record) {
	var transaction = db.transaction([ "productlix" ], "readwrite");
	var store = transaction.objectStore("productlix");
	var request = store.add(record);

	request.onerror = function(event) {
		console.log("Failed to add record");
	};

	request.onsuccess = function(event) {
		console.log("Record added");
	};
}

function addProductLixs(jsonObject) {
	var transaction = db.transaction([ "productlix" ], "readwrite");
	var store = transaction.objectStore("productlix");
	for (let i = 0; i < jsonObject.length; i++) {
		var record = jsonObject[i];
		var request = store.add(record);
		request.onerror = function(event) {
			console.log("Record error productlix");
		};
		request.onsuccess = function(event) {
			console.log("Record added productlix");
		};
//		new Promise((resolve, reject) => {
//		      const request = store.add(record);
//		      request.onerror = function(event) {
//		        console.log("Record error productlix");
//		        reject("Record error productlix");
//		      };
//		      request.onsuccess = function(event) {
//		        console.log("Record added productlix");
//		        resolve(record);
//		      };
//		    });
    }
}

function clearTableProductLix(){
	var transaction = db.transaction([ "productlix" ], "readwrite");
	var objectStore = transaction.objectStore("productlix");
	var clearRequest = objectStore.clear();
	clearRequest.onsuccess = function(event) {
	      // Data cleared successfully
	      console.log('Data cleared from object store');
	   };
	   clearRequest.onerror = function(event) {
	      // Error occurred while clearing data
	      console.error('Error clearing data:', event.target.error);
	   };
}

function updateManyProductLixs(jsonObject){
	var transaction = db.transaction([ "productlix" ], "readwrite");
	var objectStore = transaction.objectStore("productlix");
	
	for (let i = 0; i < jsonObject.length; i++) {
		var record = jsonObject[i];
		var getRequest = objectStore.get(record.id);
		getRequest.onsuccess = function(event) {
			   var record = event.target.result;
			   // Use the `put()` method to update the record in the object
				// store
			   var updateRequest = objectStore.put(record);
			   updateRequest.onsuccess = function(event) {
			      // Update operation succeeded
			      console.log('Record updated successfully');
			   };
			   updateRequest.onerror = function(event) {
			      // Update operation failed
			      console.error('Error updating record');
			   };
			};
    }
}

function updateProductLix(jsonObject){
	var transaction = db.transaction([ "productlix" ], "readwrite");
	var objectStore = transaction.objectStore("productlix");
	var record = jsonObject;
	var getRequest = objectStore.get(record.id);
	getRequest.onsuccess = function(event) {
			var record = event.target.result;
			   // Use the `put()` method to update the record in the object
				// store
			var updateRequest = objectStore.put(record);
			   updateRequest.onsuccess = function(event) {
			      // Update operation succeeded
			    console.log('Record updated successfully');
			 };
			 updateRequest.onerror = function(event) {
			      // Update operation failed
			 console.error('Error updating record');
		};
	};
}

function deleteProductLix(id){
	var transaction = db.transaction(["productlix"], "readwrite");
	var store = transaction.objectStore("productlix");
	var request = store.delete(id);

	request.onsuccess = function(event) {
	  console.log("Record deleted product" + stt);
	};

	request.onerror = function(event) {
	  console.log("Error deleting record product " + stt);
	};
}

function getProductLixs() {
	return new Promise((resolve, reject) => {
	    const transaction = db.transaction('productlix', 'readonly');
	    const objectStore = transaction.objectStore('productlix');
	    const request = objectStore.getAll();
	    const data = [];
	    request.onsuccess = (event) => {
	    const cursor  = event.target.result;
		   // Process the matched data as needed
		   var jsonData = JSON.stringify(cursor);
		   resolve(jsonData);
	    };

	    request.onerror = (event) => {
	      reject(new Error('Error retrieving data from IndexedDB'));
	    };
	  });
	/*
	 * var transaction = db.transaction([ "productlix" ], "readonly"); var store =
	 * transaction.objectStore("productlix"); var index =
	 * store.index("codekiot"); var request = index.getAll();
	 * 
	 * request.onerror = function(event) { console.log("Failed to get records"); };
	 * 
	 * request.onsuccess = function(event) { console.log("Records retrieved");
	 * var records = event.target.result; // process records };
	 */
}

function getProductLixById(id) {
	/*var transaction = db.transaction([ "productlix" ], "readonly");
	var store = transaction.objectStore("productlix");
	var query = store.get(id);

	query.onerror = function(event) {
		console.log("Failed to get records");
	};
	query.onsuccess = function(event) {
		console.log("Records retrieved");
		var records = event.target.result;
		// process records
	};*/
	return new Promise((resolve, reject) => {
	    const transaction = db.transaction([ "productlix" ], 'readonly');
	    const objectStore = transaction.objectStore("productlix");
		var query = objectStore.get(id);

		query.onsuccess = (event) => {
	      const data = event.target.result;
	      var jsonData = JSON.stringify(data);
	      resolve(jsonData);
	    };
	    query.onerror = (event) => {
	      reject(new Error('Error retrieving data from IndexedDB'));
	    };
	  });
	
}

function getProductLixByCodeKiot(codekiot) {
	return new Promise((resolve, reject) => {
	    const transaction = db.transaction([ "productlix" ], 'readonly');
	    const objectStore = transaction.objectStore("productlix");
	    const index = objectStore.index('codekiot');
		var request = index.get(codekiot);

	    request.onsuccess = (event) => {
	      const data = event.target.result;
	      var jsonData = JSON.stringify(data);
	      resolve(jsonData);
	    };

	    request.onerror = (event) => {
	      reject(new Error('Error retrieving data from IndexedDB'));
	    };
	  });
	
	/*
	 * var transaction = db.transaction([ "productlix" ], "readonly"); var store =
	 * transaction.objectStore("productlix"); const index =
	 * store.index('codekiot'); var query = index.get(codekiot); var request =
	 * index.getAll();
	 * 
	 * query.onerror = function(event) { console.log("Failed to get records"); };
	 * 
	 * query.onsuccess = function(event) { console.log("Records retrieved"); var
	 * records = event.target.result; // process records var datad =
	 * JSON.stringify(records); rcsearchproductlix([{name :'searchproductlix',
	 * value:datad}]); console.log(codekiot); console.log(records);
	 * 
	 * resolve(records);
	 * 
	 * $.ajax({ url : host + "banhang?cm=ping&dt="+datad, beforeSend :
	 * function(xhr) { xhr.setRequestHeader('token',
	 * 'c894b18f-6e51-4bf3-9a3b-0a1c2d7d4211'); }, type : "get", // chọn phương
	 * thức gửi là get dataType : "text", // dữ liệu trả về dạng text success :
	 * function(result) { // Sau khi gửi và kết quả trả về thành công thì gán
	 * nội dung trả // về // đó vào thẻ div có id = re console.log(host);
	 * console.log(result); } }); };
	 * 
	 * request.onerror = (event) => { reject(new Error('Error retrieving data
	 * from IndexedDB')); };
	 */
}

function searchProductIndexedDBData(keyword) {
	return new Promise((resolve, reject) => {
		/*var normalizedKeyWord = keyword.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
	    const transaction = db.transaction([ "productlix" ], 'readonly');
	    const objectStore = transaction.objectStore("productlix");
	    var indexTen = objectStore.index("tenhang"); // Replace "indexName" with the name of your index
	    var indexCode = objectStore.index("codekiot"); // Replace "indexName" with the name of your index
	    var datas = [];
	    var pattern = "(.*)";
    	var searchTextArr = normalizedKeyWord.split(" ");
    	for (var i = 0; i < searchTextArr.length; i++) {
    		  pattern += searchTextArr[i] + "(.*)";
    		}
    	pattern = new RegExp(pattern.toLowerCase(), "g");
    	
    	var lowerBound = keyword;
    	var upperBound = keyword;
    	var queryTen = indexTen.openCursor(IDBKeyRange.bound(lowerBound, upperBound));
    	queryTen.onsuccess = function(event) {
    		  var cursor = event.target.result;
    		  if (cursor) {
    		    var matchedData = cursor.value;
    		    console.log('Found p:autoComplete:', matchedData);
    		    datas.push(matchedData);
    		    cursor.continue();
    		  }else {
		            // Do something with the filtered data
		   	      var jsonData = JSON.stringify(datas);
		        	// Usage
		   	      resolve(jsonData);
		         }
    		};
    		queryTen.onerror = (event) => {
    		      reject(new Error('Error retrieving data from IndexedDB'));
    		};
    		var queryCode = indexCode.openCursor(IDBKeyRange.bound(lowerBound, upperBound));
    		queryCode.onsuccess = function(event) {
        		  var cursor = event.target.result;
        		  if (cursor) {
        		    var matchedData = cursor.value;
        		    console.log('Found p:autoComplete:', matchedData);
        		    datas.push(matchedData);
        		    cursor.continue();
        		  }else {
    		            // Do something with the filtered data
    		   	      var jsonData = JSON.stringify(datas);
    		        	// Usage
    		   	      resolve(jsonData);
    		         }
        		};
        		queryCode.onerror = (event) => {
        		      reject(new Error('Error retrieving data from IndexedDB'));
        		};
        		console.log(datas);*/
		  if(keyword.length > 2){
			  var normalizedKeyWord = keyword.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
		      var transaction = db.transaction('productlix', 'readonly');
		      var objectStore = transaction.objectStore('productlix');
		      var indexTenHang = objectStore.index("tenhang");
		      var indexCodekiot = objectStore.index("codekiot");
		      var data = [];
		      var pattern = "(.*)";
	          var searchTextArr = normalizedKeyWord.split(" ");
	          for (var i = 0; i < searchTextArr.length; i++) {
	        		  pattern += searchTextArr[i] + "(.*)";
	        		}
	          pattern = new RegExp(pattern.toLowerCase(), "g");
	          
		      var query = objectStore.openCursor();
		      query.onsuccess = function(event) {
		         var cursor = event.target.result;
		         if (cursor) {
		            // Check if the data matches the keyword
		        	var normalizedTenHang = cursor.value.tenhang.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
		            if (cursor.value.codekiot.match(pattern) || normalizedTenHang.match(pattern)) {
		              var dataLengh = data.length;
			            if(dataLengh <= 15){
			            	data.push(cursor.value);
			             }
		            }
		            cursor.continue();
		         }else {
		            // Do something with the filtered data
		   	      var jsonData = JSON.stringify(data);
		        	// Usage
		   	      resolve(jsonData);
		         }
		      };
		      query.onerror = (event) => {
			      reject(new Error('Error retrieving data from IndexedDB'));
			};
		  }
	});
}

function searchProductIndexedDBDataNew(keyword) {
	var normalizedKeyWord = keyword.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    var transaction = db.transaction('productlix', 'readonly');
    var objectStore = transaction.objectStore('productlix');
    // Access the index
    var indexCodekiot = objectStore.index('codekiot');
    
 // Access the index
    /* var indexTenHang = objectStore.index('tenhang'); */
    
    var pattern = "(.*)";
  	var searchTextArr = normalizedKeyWord.split(" ");
  	for (var i = 0; i < searchTextArr.length; i++) {
  		  pattern += searchTextArr[i] + "(.*)";
  		}
  	pattern = new RegExp(pattern, "g");
    
 // Define the range for matching values
    var range = IDBKeyRange.only(keyword);
 // Open a cursor to iterate over the matching values
    var cursorRequest = indexCodekiot.openCursor(range);
    
    // Handle the success event when the cursor is opened successfully
    cursorRequest.onsuccess = function(event) {
      var cursor = event.target.result;
      if (cursor) {
        // Access the matched record
        var matchedData = cursor.value;
        console.log(matchedData);
        // Move to the next cursor position
        cursor.continue();
      }
    };
}

function addCategoryinventory(jsonObject) {
	var transaction = db.transaction([ "categoryinventory" ], "readwrite");
	var store = transaction.objectStore("categoryinventory");
	for (let i = 0; i < jsonObject.length; i++) {
		var record = jsonObject[i];
		var request = store.add(record);
		request.onerror = function(event) {
			console.log("Record error branch");
		};
		request.onsuccess = function(event) {
			console.log("Record added branch");
		};
    }
}

function clearTableCategoryinventory(){
	var transaction = db.transaction([ "categoryinventory" ], "readwrite");
	var objectStore = transaction.objectStore("categoryinventory");
	var clearRequest = objectStore.clear();
	clearRequest.onsuccess = function(event) {
	      // Data cleared successfully
	      console.log('Data cleared from object store categoryinventory');
	   };
	   clearRequest.onerror = function(event) {
	      // Error occurred while clearing data
	      console.error('Error clearing data:', event.target.error);
	   };
}

function addAccount(jsonObject) {
	var transaction = db.transaction([ "account" ], "readwrite");
	var store = transaction.objectStore("account");
	for (let i = 0; i < jsonObject.length; i++) {
		var record = jsonObject[i];
		var request = store.add(record);
		request.onerror = function(event) {
			console.log("Record error account");
		};
		request.onsuccess = function(event) {
			console.log("Record added account");
		};
    }
}

function clearTableAccount(){
	var transaction = db.transaction([ "account" ], "readwrite");
	var objectStore = transaction.objectStore("account");
	var clearRequest = objectStore.clear();
	clearRequest.onsuccess = function(event) {
	  // Data cleared successfully
	  console.log('Data cleared from object store account');
	};
	clearRequest.onerror = function(event) {
	  // Error occurred while clearing data
	  console.error('Error clearing data:', event.target.error);
	};
}

function addPriceBook(jsonObject) {
	var transaction = db.transaction([ "priceBook" ], "readwrite");
	var store = transaction.objectStore("priceBook");
	for (let i = 0; i < jsonObject.length; i++) {
		var record = jsonObject[i];
		var request = store.add(record);
		request.onerror = function(event) {
			console.log("Record error priceBook");
		};
		request.onsuccess = function(event) {
			console.log("Record added priceBook");
		};
    }
}

function clearTablePriceBook(){
	var transaction = db.transaction([ "priceBook" ], "readwrite");
	var objectStore = transaction.objectStore("priceBook");
	var clearRequest = objectStore.clear();
	clearRequest.onsuccess = function(event) {
	  // Data cleared successfully
	  console.log('Data cleared from object store priceBook');
	};
	clearRequest.onerror = function(event) {
	  // Error occurred while clearing data
	  console.error('Error clearing data:', event.target.error);
	};
}
function clearTablePriceBookDetail(){
	var transaction = db.transaction([ "priceBookDetail" ], "readwrite");
	var objectStore = transaction.objectStore("priceBookDetail");
	var clearRequest = objectStore.clear();
	clearRequest.onsuccess = function(event) {
	  // Data cleared successfully
	  console.log('Data cleared from object store priceBookDetail');
	};
	clearRequest.onerror = function(event) {
	  // Error occurred while clearing data
	  console.error('Error clearing data:', event.target.error);
	};
}

function addPriceBookDetais(jsonObject) {
	var transaction = db.transaction([ "priceBookDetail" ], "readwrite");
	var store = transaction.objectStore("priceBookDetail");
	for (let i = 0; i < jsonObject.length; i++) {
		var record = jsonObject[i];
		var request = store.add(record);
		request.onerror = function(event) {
			console.log("Record error priceBookDetail");
		};
		request.onsuccess = function(event) {
			console.log("Record added priceBookDetail");
		};
    }
}

function addCustomer(jsonObject) {
	var transaction = db.transaction([ "customer" ], "readwrite");
	var store = transaction.objectStore("customer");
	for (let i = 0; i < jsonObject.length; i++) {
		var record = jsonObject[i];
		var request = store.add(record);
		request.onerror = function(event) {
			console.log("Record error customer");
		};
		request.onsuccess = function(event) {
			console.log("Record added customer");
		};
    }
}

function clearTableCustomer(){
	var transaction = db.transaction([ "customer" ], "readwrite");
	var objectStore = transaction.objectStore("customer");
	var clearRequest = objectStore.clear();
	clearRequest.onsuccess = function(event) {
	  // Data cleared successfully
	  console.log('Data cleared from object store customer');
	};
	clearRequest.onerror = function(event) {
	  // Error occurred while clearing data
	  console.error('Error clearing data:', event.target.error);
	};
}

function addLoaiThanhToan(jsonObject) {
	var transaction = db.transaction([ "loaiThanhToan" ], "readwrite");
	var store = transaction.objectStore("loaiThanhToan");
	for (let i = 0; i < jsonObject.length; i++) {
		var record = jsonObject[i];
		var request = store.add(record);
		request.onerror = function(event) {
			console.log("Record error loaiThanhToan");
		};
		request.onsuccess = function(event) {
			console.log("Record added loaiThanhToan");
		};
    }
}

function clearLoaiThanhToan(){
	var transaction = db.transaction([ "loaiThanhToan" ], "readwrite");
	var objectStore = transaction.objectStore("loaiThanhToan");
	var clearRequest = objectStore.clear();
	clearRequest.onsuccess = function(event) {
	  // Data cleared successfully
	  console.log('Data cleared from object store loaiThanhToan');
	};
	clearRequest.onerror = function(event) {
	  // Error occurred while clearing data
	  console.error('Error clearing data:', event.target.error);
	};
}

function clearTab(){
	var transaction = db.transaction([ "tab" ], "readwrite");
	var objectStore = transaction.objectStore("tab");
	var clearRequest = objectStore.clear();
	clearRequest.onsuccess = function(event) {
	  // Data cleared successfully
	  console.log('Data cleared from object store tab');
	};
	clearRequest.onerror = function(event) {
	  // Error occurred while clearing data
	  console.error('Error clearing data:', event.target.error);
	};
}

function addOneTab(record) {
	var transaction = db.transaction([ "tab" ], "readwrite");
	var store = transaction.objectStore("tab");
	var request = store.add(record);

	request.onerror = function(event) {
		console.log("Failed to add record Tab");
	};

	request.onsuccess = function(event) {
		console.log("Record added Tab");
	};
}

function addManyTab(jsonObject) {
	var transaction = db.transaction([ "tab" ], "readwrite");
	var store = transaction.objectStore("tab");
	for (let i = 0; i < jsonObject.length; i++) {
		var record = jsonObject[i];
		var request = store.add(record);
		request.onerror = function(event) {
			console.log("Record error tab");
		};
		request.onsuccess = function(event) {
			console.log("Record added tab");
		};
    }
}

function getTabs() {
	return new Promise((resolve, reject) => {
	    const transaction = db.transaction('tab', 'readonly');
	    const objectStore = transaction.objectStore('tab');
	    const request = objectStore.getAll();
	    const data = [];
	    request.onsuccess = (event) => {
	    const cursor  = event.target.result;
		   // Process the matched data as needed
		   var jsonData = JSON.stringify(cursor);
		   resolve(jsonData);
	    };
	    request.onerror = (event) => {
	      reject(new Error('Error retrieving data from IndexedDB'));
	    };
	  });
}

function addChuongTrinhKhuyenMaiDetail(jsonObject) {
	var transaction = db.transaction([ "chuongTrinhKhuyenMaiDetail" ], "readwrite");
	var store = transaction.objectStore("chuongTrinhKhuyenMaiDetail");
	for (let i = 0; i < jsonObject.length; i++) {
		var record = jsonObject[i];
		var request = store.add(record);
		request.onerror = function(event) {
			console.log("Record error chuongTrinhKhuyenMaiDetail");
		};
		request.onsuccess = function(event) {
			console.log("Record added chuongTrinhKhuyenMaiDetail");
		};
    }
}

function clearTableChuongTrinhKhuyenMaiDetail(){
	var transaction = db.transaction([ "chuongTrinhKhuyenMaiDetail" ], "readwrite");
	var objectStore = transaction.objectStore("chuongTrinhKhuyenMaiDetail");
	var clearRequest = objectStore.clear();
	clearRequest.onsuccess = function(event) {
	  // Data cleared successfully
	  console.log('Data cleared from object store chuongTrinhKhuyenMaiDetail');
	};
	clearRequest.onerror = function(event) {
	  // Error occurred while clearing data
	  console.error('Error clearing data:', event.target.error);
	};
}

function updateTabByStt(jsonObject){
	var transaction = db.transaction([ "tab" ], "readwrite");
	var objectStore = transaction.objectStore("tab");
	var record = jsonObject;
	var getRequest = objectStore.get(record.stt);
	getRequest.onsuccess = function(event) {
			var record = event.target.result;
			   // Use the `put()` method to update the record in the object
				// store
			var updateRequest = objectStore.put(record);
			   updateRequest.onsuccess = function(event) {
			      // Update operation succeeded
			    console.log('Record updated successfully tab');
			 };
			 updateRequest.onerror = function(event) {
			      // Update operation failed
			 console.error('Error updating record tab');
		};
	};
}

function deleteTabByStt(stt){
	var transaction = db.transaction(["tab"], "readwrite");
	var store = transaction.objectStore("tab");
	var request = store.delete(stt);

	request.onsuccess = function(event) {
	  console.log("Record deleted tab" + stt);
	};

	request.onerror = function(event) {
	  console.log("Error deleting record tab " + stt);
	};
}

function addBanHangTemp(record) {
	var transaction = db.transaction([ "banHangTemp" ], "readwrite");
	var store = transaction.objectStore("banHangTemp");
	var request = store.add(record);

	request.onerror = function(event) {
		console.log("Failed to add record banHangTemp");
	};

	request.onsuccess = function(event) {
		console.log("Record added banHangTemp");
	};
}

function getBanHangTemps() {
	return new Promise((resolve, reject) => {
	    const transaction = db.transaction('banHangTemp', 'readonly');
	    const objectStore = transaction.objectStore('banHangTemp');
	    const request = objectStore.getAll();
	    const data = [];
	    request.onsuccess = (event) => {
	    const cursor  = event.target.result;
		   // Process the matched data as needed
		   var jsonData = JSON.stringify(cursor);
		   resolve(jsonData);
	    };
	    request.onerror = (event) => {
	      reject(new Error('Error retrieving data from IndexedDB banHangTemp'));
	    };
	  });
}

function clearBanHangTemps(){
	var transaction = db.transaction([ "banHangTemp" ], "readwrite");
	var objectStore = transaction.objectStore("banHangTemp");
	var clearRequest = objectStore.clear();
	clearRequest.onsuccess = function(event) {
	  // Data cleared successfully
	  console.log('Data cleared from object store banHangTemp');
	};
	clearRequest.onerror = function(event) {
	  // Error occurred while clearing data
	  console.error('Error clearing data:', event.target.error);
	};
}

function deleteBanHangTemp(invoiceCode){
	var transaction = db.transaction(["banHangTemp"], "readwrite");
	var store = transaction.objectStore("banHangTemp");
	var request = store.delete(invoiceCode);

	request.onsuccess = function(event) {
	  console.log("Record deleted banHangTemp" + invoiceCode);
	};

	request.onerror = function(event) {
	  console.log("Error deleting record banHangTemp " + invoiceCode);
	};
}

// Function to set a cookie
function setCookie(name, value, daysToExpire, path) {
  var expirationDate = new Date();
  expirationDate.setDate(expirationDate.getDate() + daysToExpire);

  var cookieValue = value + "; expires=" + expirationDate.toUTCString();

  document.cookie = name + "=" + cookieValue + "; path=" + path;
}
