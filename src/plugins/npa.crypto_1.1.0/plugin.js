/*
 * plugin.js - Cryptographic service provider for NPA
 * Copyright 2024 Nicolas Renaudet - All rights reserved
 */
 
const CIPHER_KEY = 'NPA is a right tool only for you';
const CIPHER_NAME = 'aes-256-cbc';//-----------------;
const CIPHER_KEY_LENGTH = 32;
 
const Plugin = require('../../core/plugin.js');
const crypto = require('crypto');
const KEY_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
 
var plugin = new Plugin();

/*
 * Returns the default cipher key.
 * The key can be overridden by the NPA_CRYPTO_KEY environment variable (see "crypto.key" in manifest.json).
 * An overriding key must be exactly 32 bytes long (aes-256), otherwise it is ignored and the built-in key is used.
 */
plugin.getDefaultKey = function(){
	if(typeof this.defaultKey=='undefined'){
		this.defaultKey = CIPHER_KEY;
		let configuredKey = this.getConfigValue('crypto.key','string');
		if(typeof configuredKey=='string' && configuredKey.length>0){
			if(Buffer.byteLength(configuredKey,'utf8')==CIPHER_KEY_LENGTH){
				this.defaultKey = configuredKey;
				this.info('default cipher key overridden by environment');
			}else{
				this.error('invalid default cipher key provided by environment: expected '+CIPHER_KEY_LENGTH+' bytes - using built-in key');
			}
		}
	}
	return this.defaultKey;
}

/*
 * Encrypts data. Returns the hex encoded cipher text, or null if the operation failed.
 * @param {string} data - the data to encrypt
 * @param {string} key  - optional 32 bytes key. Defaults to the plugin default key.
 */
plugin.encrypt = function(data,key){
	this.trace('-> encrypt()');
	try{
		this.debug('data is "'+data+'"');
		this.debug('custom key provided: '+(typeof key!='undefined'));
		if(typeof key=='undefined'){
			key = this.getDefaultKey();
		}
		var cipher = crypto.createCipheriv(CIPHER_NAME, key,Buffer.from('vectorvector1234'));  
		var encryptedData = cipher.update(data, 'utf8', 'hex') + cipher.final('hex');
		this.debug('encrypted data is >'+encryptedData+'<');
		this.trace('<- encrypt()');
		return encryptedData;
	}catch(e){
		this.error('encrypt() failed: '+(e && e.message?e.message:e));
		this.trace('<- encrypt() - error');
		return null;
	}
}

/*
 * Decrypts data. Returns the decrypted text, or null if the operation failed.
 * @param {string} encryptedData - the hex encoded cipher text
 * @param {string} key           - optional 32 bytes key. Defaults to the plugin default key.
 */
plugin.decrypt = function(encryptedData,key){
	this.trace('-> decrypt()');
	try{
		this.debug('encryptedData is "'+encryptedData+'"');
		this.debug('custom key provided: '+(typeof key!='undefined'));
		if(typeof key=='undefined'){
			key = this.getDefaultKey();
		}
		var decipher = crypto.createDecipheriv(CIPHER_NAME, key, Buffer.from('vectorvector1234'));
		var decryptedData = decipher.update(encryptedData, 'hex', 'utf8') + decipher.final('utf8');
		this.debug('decrypted data is >'+decryptedData+'<');
		this.trace('<- decrypt()');
		return decryptedData;
	}catch(e){
		this.error('decrypt() failed: '+(e && e.message?e.message:e));
		this.trace('<- decrypt() - error');
		return null;
	}
}

plugin.generateRandomKey = function(){
	this.trace('-> generateRandomKey()');
	let generatedKey = '';
	let maxIndex = KEY_CHARS.length;
	for(var i=0;i<32;i++){
		generatedKey += KEY_CHARS.charAt(Math.floor(Math.random()*maxIndex));
	}
	this.trace('<- generateRandomKey()');
	return generatedKey;
}

module.exports = plugin;
