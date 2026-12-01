import "reflect-metadata";
import dotenv from "dotenv";
import path from "path";
import { DataSource } from "typeorm";
import { Profissional } from "../entities/Profissional";
import { Paciente } from "../entities/Paciente";
import { Bebe } from "../entities/Bebe";
import { Visita } from "../entities/Visita";
import { Consulta } from "../entities/Consulta";
import { Vacinacao } from "../entities/Vacinacao";
import { AvaliacaoOdontologica } from "../entities/AvaliacaoOdontologica";

// Carrega .env independente de o comando rodar na raiz ou dentro de backend/
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
dotenv.config();

const dbType = process.env.DB_TYPE?.trim().toLowerCase();
const dbHost = process.env.DB_HOST?.trim();
const dbUser = (process.env.DB_USERNAME || process.env.DB_USER)?.trim();
const dbPassword = process.env.DB_PASSWORD?.trim();
const dbName = (process.env.DB_DATABASE || process.env.DB_NAME)?.trim();

const isPostgres =
  dbType === "postgres" ||
  (dbType !== "sqlite" && Boolean(dbHost && dbName && dbUser));

const entities = [
  Profissional,
  Paciente,
  Bebe,
  Visita,
  Consulta,
  Vacinacao,
  AvaliacaoOdontologica,
];

export const AppDataSource = new DataSource(
  isPostgres
    ? {
        type: "postgres",
        host: dbHost || "localhost",
        port: Number(process.env.DB_PORT) || 5432,
        username: dbUser || "postgres",
        password: dbPassword ?? "",
        database: dbName || "sistema_cegonha",
        synchronize: true,
        logging: false,
        entities,
      }
    : {
        type: "sqlite",
        database: dbName || "sistema_cegonha.sqlite",
        synchronize: true,
        logging: false,
        entities,
      },
);
