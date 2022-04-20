/*
	Functions used to generate response sets
*/
let resfn = new function() {
	this.handle = function(qdat, full_dat) {
		// Make a function map to keep functions private
		const map = {
			"qid_value" : qid_value,
			"int_range" : int_range,
			"bookend" : bookend,
		};
		// The function to call
		const fn = qdat["response_fn"]["function"] ;
		// Return the set given by the function
		return(map[fn](qdat, full_dat));
	};

	let qid_value = function(qdat, full_dat) {
		// The function data
		const fndat = qdat["response_fn"];
		// The qid to check against
		const qid   = fndat["qid"];
		// The value of the qid to check against
		const qvalue = full_dat[qid];
		// The possible return values
		const values = fndat["values"];
		if (qvalue in values) {
			return(values[qvalue]);
		} else {
			return([])
		}
	}

	let int_range = function(qdat, full_dat) {
		// The function data
		const fndat = qdat["response_fn"];
		// The qid to check against
		const from   = fndat["from"];
		const to     = fndat["to"];

		let out = [];
		for (let i = from; i <= to ; i++) {
			out.push(i);
		}
		return(out)
	}

	let bookend = function(qdat, full_dat) {
		// The function data
		const fndat = qdat["response_fn"];
		// The qid to check against
		const from   = fndat["from"];
		const to     = fndat["to"];

		const lowest   = fndat["lowest"];
		const highest  = fndat["highest"];

		let out = [];
		for (let i = from; i <= to ; i++) {
			if (i == from) {
				out.push(i + " - " + lowest);
			} else if (i == to) {
				out.push(i + " - " + highest);
			} else	{
				out.push(i);
			}
		}
		return(out)
	}
}

/*
	Functions used for logical checks
*/
let logic = new function() {
	// The default "show me" function
	this.default = function(qdat, fnnum, full_dat) {
		return(true);
	}

	this.equals = function(qdat, fnnum, full_dat) {
		const show = qdat["show"][fnnum];
		const val = full_dat[show["qid"]];
		return(val == show["value"]);
	}

	this.includes = function(qdat, fnnum, full_dat) {
		const show = qdat["show"][fnnum];
		const show_value = show["value"];
		const full_value = full_dat[show["qid"]];

		let res = false;
		if (full_value.constructor.name == "Array") {
			res = full_value.includes(show_value);
		} else if (full_value.constructor.name == "Object") {
			res = show_value in full_value;
		} else {
			res = show_value == full_value;
		}

		return(res);
	}

	this.not_equals = function(qdat, fnnum, full_dat) {
		const show = qdat["show"][fnnum];
		return(full_dat[show["qid"]] != show["value"]);
	}

	this.regex = function(qdat, fnnum, full_dat) {
		const show = qdat["show"][fnnum];
		// Build a regex and test it against a value in a qid
		let re = new RegExp(show["regex"]);
		return(re.test(full_dat[show["qid"]]));
	}
}

/*
	Functions used for parsing arrays of text
*/
let rparse = new function() {
	this.handle = function(qdat, full_dat) {
		let res = qdat["responses"];
		if (res.constructor.name == "Array") {
			for (let i = 0; i < res.length ; i++) {
				res[i] = tparse.handle(qdat, full_dat, res[i]);
			}
		} else if (res.constructor.name == "Object") {
			for (let i in res) {
				res[i] = tparse.handle(qdat, full_dat, "" + res[i]);
			}
		} else {
			res = tparse.handle(qdat, full_dat, res);
		}
		return(res);
	};
}

/*
	Functions used for parsing text
*/
let tparse = new function() {
	// The public handler function
	this.handle = function(qdat, full_dat, text, raw) {

		if (raw === undefined) {
			raw = false;
		} else if (raw !== true & raw !== false) {
			raw = false;
		}

		// Make a function map to keep functions private
		const map = {
			"sub"    : sub,
			"dsub"   : dsub,
			"fn"     : fn,
		};
		// The function fields
		const fnrx  = /@@([^@]+)@([^@]*)@@/g;
		// Matches for function fields
		const matches = text.matchAll(fnrx);
		// Track the resulting replacments
		let subs = {};
		for (const match of matches) {
			// Get the function and the argument passed through
			const fn  = match[1];
			const arg = match[2];
			subs[match[0]] = map[fn](qdat, full_dat, arg);
		}

		if (raw) {
			text = [];
		}

		let count = -1;
		for (let key in subs) {
			if (raw) {
				count += 1;
				text[count] = subs[key];
			} else {
				let val = new RegExp(key, "g");
				text = text.replace(val, subs[key])
			}
		}
		if (raw & text.length == 1) {
			text = text[0];
		}
		return(text);
	};

	// Allow a list specified in qdat to specify a path to an object in fdat
	let dsub = function(qdat, full_dat, arg) {
		const field = qdat[arg];
		if (field.constructor.name == "Array") {
			for (let i = 0; i < field.length ; i++) {
				full_dat = full_dat[field[i]];
			}
		} else {
			full_dat = full_dat[field];
		}
		return(full_dat);
	}

	// Sample some set of options in the qdat
	let sub = function(qdat, full_dat, arg) {
		const options = qdat[arg];
		let res = "";
		if (options.constructor.name == "Array") {
			res = options[Math.floor(Math.random() * options.length)];
		} else {
			res = options;
		}
		return(res);
	}


	// Sample some set of options in the qdat
	let fn = function(qdat, full_dat, arg) {
		const field = qdat[arg];

		const fn_name = field["name"];
		const fn_file = field["file"];

		$.ajax({
			async: false,
			url: fn_file,
			dataType: "script",
			success: function(data, textStatus, jqxhr) {
			}
		});

		let code = "return " + fn_name + "(qdat, full_dat, arg)";
		let tfn  = new Function('qdat', 'full_dat', 'arg', code);
		let val = tfn(qdat, full_dat, arg);

		return(val);
	}

}

export {resfn, logic, rparse, tparse};
