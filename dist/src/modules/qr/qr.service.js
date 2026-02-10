"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QrService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const QRCode = __importStar(require("qrcode"));
const encryption_1 = require("../../utils/encryption");
let QrService = class QrService {
    configService;
    whatsappNumber;
    encryptionKey;
    constructor(configService) {
        this.configService = configService;
        this.whatsappNumber = this.configService.get('WHATSAPP_NUMBER', '59178123456');
        this.encryptionKey = this.configService.get('ENCRYPTION_KEY');
        if (!this.encryptionKey) {
            console.warn('⚠️ ENCRYPTION_KEY not configured. QR generation will fail.');
        }
    }
    generateWhatsAppUrlWithBoleta(boletaData) {
        if (!this.encryptionKey) {
            throw new Error('ENCRYPTION_KEY not configured');
        }
        const encryptedBoleta = (0, encryption_1.encryptBoleta)(boletaData, this.encryptionKey);
        const message = `BOLETA:${encryptedBoleta}`;
        return `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`;
    }
    async generateQrCodeBase64WithBoleta(boletaData) {
        const whatsappUrl = this.generateWhatsAppUrlWithBoleta(boletaData);
        const qrCodeDataUrl = await QRCode.toDataURL(whatsappUrl, {
            errorCorrectionLevel: 'M',
            type: 'image/png',
            width: 300,
            margin: 2,
        });
        return qrCodeDataUrl;
    }
    async generateQrCodeBufferWithBoleta(boletaData) {
        const whatsappUrl = this.generateWhatsAppUrlWithBoleta(boletaData);
        const qrCodeBuffer = await QRCode.toBuffer(whatsappUrl, {
            errorCorrectionLevel: 'M',
            type: 'png',
            width: 300,
            margin: 2,
        });
        return qrCodeBuffer;
    }
};
exports.QrService = QrService;
exports.QrService = QrService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], QrService);
//# sourceMappingURL=qr.service.js.map