export interface BoletaData {
    id: string;
    Periodo: string;
    Nombre: string;
    Nro_registro: string;
    Materias: string[];
}
export declare function encryptBoleta(boletaObj: BoletaData, keyHex: string): string;
export declare function decryptBoleta(encryptedData: string, keyHex: string): BoletaData | null;
