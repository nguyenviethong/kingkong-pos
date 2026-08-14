var db_ad;
function deleteDBAd(){
	var dbName = 'kiot-ad';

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
function openDBAd() {
	var request = window.indexedDB.open('kiot-ad', 1);

	request.onerror = function(event) {
		console.log("Failed to open database");
	};

	request.onsuccess = function(event) {
		db_ad = event.target.result;
		console.log("Database opened " + 'kiot-ad');
	};

	request.onupgradeneeded = function(event) {
		var db = event.target.result;
		var storePro = db.createObjectStore("productlix_ad", {
			keyPath : "id"
		});
		storePro.createIndex("codekiot", "codekiot", {
			unique : false
		});
		storePro.createIndex("tenhang", "tenhang", {
			unique : false
		});
	};
}

function addProductLixAd(record) {
	var transaction = db_ad.transaction([ "productlix_ad" ], "readwrite");
	var store = transaction.objectStore("productlix_ad");
	var request = store.add(record);

	request.onerror = function(event) {
		console.log("Failed to add record addProductLix");
	};

	request.onsuccess = function(event) {
		console.log("Record added addProductLix");
	};
}

function addProductLixsAd(jsonObject) {
	var transaction = db_ad.transaction([ "productlix_ad" ], "readwrite");
	var store = transaction.objectStore("productlix_ad");
	for (let i = 0; i < jsonObject.length; i++) {
		var record = jsonObject[i];
		var request = store.add(record);
		request.onerror = function(event) {
			console.log("Record error addProductLixs");
		};
		request.onsuccess = function(event) {
			console.log("Record added addProductLixs");
		};
    }
}

function clearTableProductLixAd(){
	var transaction = db_ad.transaction([ "productlix_ad" ], "readwrite");
	var objectStore = transaction.objectStore("productlix_ad");
	var clearRequest = objectStore.clear();
	clearRequest.onsuccess = function(event) {
	      // Data cleared successfully
	      console.log('Data cleared from object store clearTableProductLix');
	   };
	   clearRequest.onerror = function(event) {
	      // Error occurred while clearing data
	      console.error('Error clearTableProductLix data:', event.target.error);
	   };
}

function updateManyProductLixsAd(jsonObject){
	var transaction = db_ad.transaction([ "productlix_ad" ], "readwrite");
	var objectStore = transaction.objectStore("productlix_ad");
	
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
			      console.log('Record updated successfully updateManyProductLixs');
			   };
			   updateRequest.onerror = function(event) {
			      // Update operation failed
			      console.error('Error updating record updateManyProductLixs');
			   };
			};
    }
}

function updateProductLixAd(jsonObject){
	var transaction = db_ad.transaction([ "productlix_ad" ], "readwrite");
	var objectStore = transaction.objectStore("productlix_ad");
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

function deleteProductLixAd(id){
	var transaction = db_ad.transaction(["productlix_ad"], "readwrite");
	var store = transaction.objectStore("productlix_ad");
	var request = store.delete(id);

	request.onsuccess = function(event) {
	  console.log("Record deleted product" + stt);
	};

	request.onerror = function(event) {
	  console.log("Error deleting record product " + stt);
	};
}

function getProductLixsAd() {
	return new Promise((resolve, reject) => {
	    const transaction = db_ad.transaction('productlix_ad', 'readonly');
	    const objectStore = transaction.objectStore('productlix_ad');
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

function getProductLixByIdAd(id) {
	return new Promise((resolve, reject) => {
	    const transaction = db_ad.transaction([ "productlix_ad" ], 'readonly');
	    const objectStore = transaction.objectStore("productlix_ad");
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

function getProductLixByCodeKiotAd(codekiot) {
	return new Promise((resolve, reject) => {
	    const transaction = db_ad.transaction([ "productlix_ad" ], 'readonly');
	    const objectStore = transaction.objectStore("productlix_ad");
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
	
}

function searchProductIndexedDBDataAd(keyword) {
	return new Promise((resolve, reject) => {
		  if(keyword.length > 2){
			  var normalizedKeyWord = keyword.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
		      var transaction = db_ad.transaction('productlix_ad', 'readonly');
		      var objectStore = transaction.objectStore('productlix_ad');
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

function searchProductIndexedDBDataNewAd(keyword) {
	var normalizedKeyWord = keyword.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    var transaction = db_ad.transaction('productlix_ad', 'readonly');
    var objectStore = transaction.objectStore('productlix_ad');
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

// Function to set a cookie
function setCookieAd(name, value, daysToExpire, path) {
  var expirationDate = new Date();
  expirationDate.setDate(expirationDate.getDate() + daysToExpire);

  var cookieValue = value + "; expires=" + expirationDate.toUTCString();

  document.cookie = name + "=" + cookieValue + "; path=" + path;
}

function convertViToEn(data){
		 var normalizedData = data;
		 try {
			normalizedData = data.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
	} catch (e) {
	}
		 return normalizedData;
	}
