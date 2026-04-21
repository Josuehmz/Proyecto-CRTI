package db

import (
	"database/sql"
	"log"
	"path/filepath"
	"runtime"

	_ "modernc.org/sqlite"
)

var DB *sql.DB

func Init(dbPath string) {
	var err error
	DB, err = sql.Open("sqlite", dbPath)
	if err != nil {
		log.Fatalf("Error abriendo base de datos: %v", err)
	}
	DB.SetMaxOpenConns(1)
	if err = DB.Ping(); err != nil {
		log.Fatalf("Error conectando a base de datos: %v", err)
	}
	createTables()
	Seed()
	log.Println("✅ Base de datos lista")
}

func DefaultPath() string {
	_, filename, _, _ := runtime.Caller(0)
	root := filepath.Join(filepath.Dir(filename), "../..")
	return filepath.Join(root, "database.db")
}

func createTables() {
	schema := `
	PRAGMA foreign_keys = ON;
	PRAGMA journal_mode = WAL;

	CREATE TABLE IF NOT EXISTS users (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL,
		email TEXT UNIQUE NOT NULL,
		password_hash TEXT NOT NULL,
		role TEXT NOT NULL DEFAULT 'client',
		phone TEXT,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS farmer_profiles (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		user_id INTEGER NOT NULL UNIQUE,
		farm_name TEXT DEFAULT '',
		location TEXT DEFAULT '',
		region TEXT DEFAULT '',
		bio TEXT DEFAULT '',
		founded_year INTEGER,
		photo_url TEXT,
		FOREIGN KEY (user_id) REFERENCES users(id)
	);

	CREATE TABLE IF NOT EXISTS products (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		producer_id INTEGER NOT NULL,
		name TEXT NOT NULL,
		description TEXT DEFAULT '',
		price REAL NOT NULL,
		stock REAL DEFAULT 0,
		unit TEXT DEFAULT 'kg',
		harvest_date TEXT,
		origin_region TEXT DEFAULT '',
		category TEXT DEFAULT 'fruta',
		image_url TEXT,
		is_active INTEGER DEFAULT 1,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY (producer_id) REFERENCES users(id)
	);

	CREATE TABLE IF NOT EXISTS recipes (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		product_id INTEGER NOT NULL,
		title TEXT NOT NULL,
		description TEXT DEFAULT '',
		ingredients TEXT NOT NULL DEFAULT '[]',
		steps TEXT NOT NULL DEFAULT '[]',
		prep_time INTEGER DEFAULT 20,
		servings INTEGER DEFAULT 4,
		difficulty TEXT DEFAULT 'Fácil',
		image_url TEXT,
		FOREIGN KEY (product_id) REFERENCES products(id)
	);

	CREATE TABLE IF NOT EXISTS tips (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		product_id INTEGER NOT NULL,
		title TEXT NOT NULL,
		content TEXT NOT NULL,
		tip_type TEXT DEFAULT 'almacenamiento',
		FOREIGN KEY (product_id) REFERENCES products(id)
	);

	CREATE TABLE IF NOT EXISTS orders (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		client_id INTEGER,
		client_name TEXT NOT NULL,
		client_email TEXT NOT NULL,
		client_phone TEXT,
		client_address TEXT,
		product_id INTEGER NOT NULL,
		quantity REAL NOT NULL,
		unit_price REAL NOT NULL,
		total_price REAL NOT NULL,
		status TEXT DEFAULT 'pendiente',
		notes TEXT,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY (product_id) REFERENCES products(id)
	);
	`
	if _, err := DB.Exec(schema); err != nil {
		log.Fatalf("Error creando tablas: %v", err)
	}
}
