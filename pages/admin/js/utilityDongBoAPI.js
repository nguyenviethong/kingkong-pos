
function UtilityDongBoAPI() {
	 // Inject $q into the class constructor
}

//Add a method to the class
UtilityDongBoAPI.prototype.dongBoSanPham = function($q,pageSize,pageIndex,branchId) {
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
        data.filter(function(option) {
		    try {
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
        var errMsg = error.data.msg;
    	console.log('Error:' + errMsg);
      });
	return deferred.promise;
};
UtilityDongBoAPI.prototype.dongBoCategoryInventory = function(contentType,accessToken) {
	
};