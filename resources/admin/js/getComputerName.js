(function() {
	var computerNameElement = document.getElementById('computerName');

	if (computerNameElement) {
		computerNameElement.textContent = getComputerName();
	}

	function getComputerName() {
		// This is just an example, you might need to use other methods to
		// retrieve the computer name
		// return window.navigator && window.navigator.userAgent || 'Unknown';
//		try {
//			var network = new ActiveXObject('WScript.Network');
//			computerName = network.ComputerName;
//		} catch (e) {
			var computerName = window.navigator && window.navigator.userAgent
					|| 'Unknown';
//		}
		// Call the getLocalComputerName function and provide a callback
			
			var computerName1 = window.location.hostname;
			console.log("Computer Name:", computerName1);

			
		return computerName;
	}
})();
