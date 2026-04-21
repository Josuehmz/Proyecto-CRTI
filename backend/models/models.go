package models

import "database/sql"

type User struct {
	ID        int64          `json:"id"`
	Name      string         `json:"name"`
	Email     string         `json:"email"`
	Role      string         `json:"role"`
	Phone     sql.NullString `json:"phone"`
	CreatedAt string         `json:"created_at"`
}

type FarmerProfile struct {
	ID          int64          `json:"id"`
	UserID      int64          `json:"user_id"`
	FarmName    string         `json:"farm_name"`
	Location    string         `json:"location"`
	Region      string         `json:"region"`
	Bio         string         `json:"bio"`
	FoundedYear sql.NullInt64  `json:"founded_year"`
	PhotoURL    sql.NullString `json:"photo_url"`
	Name        string         `json:"name,omitempty"`
	Email       string         `json:"email,omitempty"`
	Phone       sql.NullString `json:"phone,omitempty"`
}

type Product struct {
	ID             int64          `json:"id"`
	ProducerID     int64          `json:"producer_id"`
	Name           string         `json:"name"`
	Description    string         `json:"description"`
	Price          float64        `json:"price"`
	Stock          float64        `json:"stock"`
	Unit           string         `json:"unit"`
	HarvestDate    sql.NullString `json:"harvest_date"`
	OriginRegion   string         `json:"origin_region"`
	Category       string         `json:"category"`
	ImageURL       sql.NullString `json:"image_url"`
	IsActive       int            `json:"is_active"`
	CreatedAt      string         `json:"created_at"`
	ProducerName   string         `json:"producer_name,omitempty"`
	ProducerEmail  string         `json:"producer_email,omitempty"`
	FarmName       sql.NullString `json:"farm_name,omitempty"`
	FarmLocation   sql.NullString `json:"location,omitempty"`
	FarmRegion     sql.NullString `json:"farm_region,omitempty"`
	FarmerBio      sql.NullString `json:"bio,omitempty"`
	FarmerFounded  sql.NullInt64  `json:"founded_year,omitempty"`
	FarmerPhotoURL sql.NullString `json:"farmer_photo_url,omitempty"`
}

type Recipe struct {
	ID          int64          `json:"id"`
	ProductID   int64          `json:"product_id"`
	Title       string         `json:"title"`
	Description string         `json:"description"`
	Ingredients string         `json:"ingredients"`
	Steps       string         `json:"steps"`
	PrepTime    int            `json:"prep_time"`
	Servings    int            `json:"servings"`
	Difficulty  string         `json:"difficulty"`
	ImageURL    sql.NullString `json:"image_url"`
}

type Tip struct {
	ID        int64  `json:"id"`
	ProductID int64  `json:"product_id"`
	Title     string `json:"title"`
	Content   string `json:"content"`
	TipType   string `json:"tip_type"`
}

type Order struct {
	ID            int64          `json:"id"`
	ClientID      sql.NullInt64  `json:"client_id"`
	ClientName    string         `json:"client_name"`
	ClientEmail   string         `json:"client_email"`
	ClientPhone   sql.NullString `json:"client_phone"`
	ClientAddress sql.NullString `json:"client_address"`
	ProductID     int64          `json:"product_id"`
	Quantity      float64        `json:"quantity"`
	UnitPrice     float64        `json:"unit_price"`
	TotalPrice    float64        `json:"total_price"`
	Status        string         `json:"status"`
	Notes         sql.NullString `json:"notes"`
	CreatedAt     string         `json:"created_at"`
	ProductName   string         `json:"product_name,omitempty"`
	Unit          string         `json:"unit,omitempty"`
	ImageURL      sql.NullString `json:"image_url,omitempty"`
	ProducerName  string         `json:"producer_name,omitempty"`
}

type Claims struct {
	ID    int64  `json:"id"`
	Email string `json:"email"`
	Role  string `json:"role"`
	Name  string `json:"name"`
}
