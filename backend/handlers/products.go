package handlers

import (
	"net/http"
	"strconv"

	"delcampo/db"
	"delcampo/models"

	"github.com/gin-gonic/gin"
)

func GetProducts(c *gin.Context) {
	query := `
		SELECT p.id, p.producer_id, p.name, p.description, p.price, p.stock, p.unit,
		       p.harvest_date, p.origin_region, p.category, p.image_url, p.is_active, p.created_at,
		       u.name as producer_name,
		       COALESCE(fp.farm_name,'') as farm_name,
		       COALESCE(fp.location,'') as location
		FROM products p
		JOIN users u ON p.producer_id = u.id
		LEFT JOIN farmer_profiles fp ON fp.user_id = p.producer_id
		WHERE p.is_active = 1`

	args := []interface{}{}

	if cat := c.Query("category"); cat != "" {
		query += " AND p.category = ?"
		args = append(args, cat)
	}
	if region := c.Query("region"); region != "" {
		query += " AND p.origin_region LIKE ?"
		args = append(args, "%"+region+"%")
	}
	if search := c.Query("search"); search != "" {
		query += " AND (p.name LIKE ? OR p.description LIKE ?)"
		args = append(args, "%"+search+"%", "%"+search+"%")
	}
	if pid := c.Query("producer_id"); pid != "" {
		query += " AND p.producer_id = ?"
		args = append(args, pid)
	}
	query += " ORDER BY p.created_at DESC"

	rows, err := db.DB.Query(query, args...)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	type ProductRow struct {
		ID           int64          `json:"id"`
		ProducerID   int64          `json:"producer_id"`
		Name         string         `json:"name"`
		Description  string         `json:"description"`
		Price        float64        `json:"price"`
		Stock        float64        `json:"stock"`
		Unit         string         `json:"unit"`
		HarvestDate  models.NullString `json:"harvest_date"`
		OriginRegion string         `json:"origin_region"`
		Category     string         `json:"category"`
		ImageURL     models.NullString `json:"image_url"`
		IsActive     int            `json:"is_active"`
		CreatedAt    string         `json:"created_at"`
		ProducerName string         `json:"producer_name"`
		FarmName     string         `json:"farm_name"`
		Location     string         `json:"location"`
	}

	var products []ProductRow
	for rows.Next() {
		var p ProductRow
		rows.Scan(&p.ID, &p.ProducerID, &p.Name, &p.Description, &p.Price, &p.Stock, &p.Unit,
			&p.HarvestDate, &p.OriginRegion, &p.Category, &p.ImageURL, &p.IsActive, &p.CreatedAt,
			&p.ProducerName, &p.FarmName, &p.Location)
		products = append(products, p)
	}
	if products == nil {
		products = []ProductRow{}
	}
	c.JSON(http.StatusOK, products)
}

func GetProduct(c *gin.Context) {
	id := c.Param("id")
	row := db.DB.QueryRow(`
		SELECT p.id, p.producer_id, p.name, p.description, p.price, p.stock, p.unit,
		       p.harvest_date, p.origin_region, p.category, p.image_url, p.is_active, p.created_at,
		       u.name, u.email,
		       COALESCE(fp.farm_name,''), COALESCE(fp.location,''), COALESCE(fp.region,''),
		       COALESCE(fp.bio,''), fp.founded_year, fp.photo_url
		FROM products p
		JOIN users u ON p.producer_id = u.id
		LEFT JOIN farmer_profiles fp ON fp.user_id = p.producer_id
		WHERE p.id = ? AND p.is_active = 1`, id)

	type FullProduct struct {
		ID            int64             `json:"id"`
		ProducerID    int64             `json:"producer_id"`
		Name          string            `json:"name"`
		Description   string            `json:"description"`
		Price         float64           `json:"price"`
		Stock         float64           `json:"stock"`
		Unit          string            `json:"unit"`
		HarvestDate   models.NullString `json:"harvest_date"`
		OriginRegion  string            `json:"origin_region"`
		Category      string            `json:"category"`
		ImageURL      models.NullString `json:"image_url"`
		IsActive      int               `json:"is_active"`
		CreatedAt     string            `json:"created_at"`
		ProducerName  string            `json:"producer_name"`
		ProducerEmail string            `json:"producer_email"`
		FarmName      string            `json:"farm_name"`
		Location      string            `json:"location"`
		FarmRegion    string            `json:"farm_region"`
		Bio           string            `json:"bio"`
		FoundedYear   models.NullInt64  `json:"founded_year"`
		PhotoURL      models.NullString `json:"photo_url"`
	}

	var p FullProduct
	err := row.Scan(&p.ID, &p.ProducerID, &p.Name, &p.Description, &p.Price, &p.Stock, &p.Unit,
		&p.HarvestDate, &p.OriginRegion, &p.Category, &p.ImageURL, &p.IsActive, &p.CreatedAt,
		&p.ProducerName, &p.ProducerEmail, &p.FarmName, &p.Location, &p.FarmRegion,
		&p.Bio, &p.FoundedYear, &p.PhotoURL)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Producto no encontrado"})
		return
	}
	c.JSON(http.StatusOK, p)
}

func CreateProduct(c *gin.Context) {
	claims := c.MustGet("user").(*models.Claims)
	var body struct {
		Name         string  `json:"name" binding:"required"`
		Description  string  `json:"description"`
		Price        float64 `json:"price" binding:"required"`
		Stock        float64 `json:"stock"`
		Unit         string  `json:"unit"`
		HarvestDate  string  `json:"harvest_date"`
		OriginRegion string  `json:"origin_region"`
		Category     string  `json:"category"`
		ImageURL     string  `json:"image_url"`
		ProducerID   int64   `json:"producer_id"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Nombre y precio son requeridos"})
		return
	}
	producerID := claims.ID
	if claims.Role == "admin" && body.ProducerID != 0 {
		producerID = body.ProducerID
	}
	if body.Unit == "" {
		body.Unit = "kg"
	}
	if body.Category == "" {
		body.Category = "fruta"
	}
	res, err := db.DB.Exec(
		"INSERT INTO products (producer_id, name, description, price, stock, unit, harvest_date, origin_region, category, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
		producerID, body.Name, body.Description, body.Price, body.Stock, body.Unit,
		nullStr(body.HarvestDate), body.OriginRegion, body.Category, nullStr(body.ImageURL),
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	id, _ := res.LastInsertId()
	c.JSON(http.StatusCreated, gin.H{"id": id, "message": "Producto creado"})
}

func UpdateProduct(c *gin.Context) {
	claims := c.MustGet("user").(*models.Claims)
	id := c.Param("id")

	var existing struct{ ProducerID int64 }
	if err := db.DB.QueryRow("SELECT producer_id FROM products WHERE id = ?", id).Scan(&existing.ProducerID); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Producto no encontrado"})
		return
	}
	if claims.Role != "admin" && existing.ProducerID != claims.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "No puedes editar este producto"})
		return
	}

	var body map[string]interface{}
	c.ShouldBindJSON(&body)

	if name, ok := body["name"]; ok {
		db.DB.Exec("UPDATE products SET name = ? WHERE id = ?", name, id)
	}
	if desc, ok := body["description"]; ok {
		db.DB.Exec("UPDATE products SET description = ? WHERE id = ?", desc, id)
	}
	if price, ok := body["price"]; ok {
		db.DB.Exec("UPDATE products SET price = ? WHERE id = ?", price, id)
	}
	if stock, ok := body["stock"]; ok {
		db.DB.Exec("UPDATE products SET stock = ? WHERE id = ?", stock, id)
	}
	if unit, ok := body["unit"]; ok {
		db.DB.Exec("UPDATE products SET unit = ? WHERE id = ?", unit, id)
	}
	if hd, ok := body["harvest_date"]; ok {
		db.DB.Exec("UPDATE products SET harvest_date = ? WHERE id = ?", hd, id)
	}
	if or_, ok := body["origin_region"]; ok {
		db.DB.Exec("UPDATE products SET origin_region = ? WHERE id = ?", or_, id)
	}
	if img, ok := body["image_url"]; ok {
		db.DB.Exec("UPDATE products SET image_url = ? WHERE id = ?", img, id)
	}
	if active, ok := body["is_active"]; ok {
		db.DB.Exec("UPDATE products SET is_active = ? WHERE id = ?", active, id)
	}
	c.JSON(http.StatusOK, gin.H{"message": "Producto actualizado"})
}

func DeleteProduct(c *gin.Context) {
	claims := c.MustGet("user").(*models.Claims)
	id := c.Param("id")
	var producerID int64
	if err := db.DB.QueryRow("SELECT producer_id FROM products WHERE id = ?", id).Scan(&producerID); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Producto no encontrado"})
		return
	}
	if claims.Role != "admin" && producerID != claims.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "No puedes eliminar este producto"})
		return
	}
	db.DB.Exec("UPDATE products SET is_active = 0 WHERE id = ?", id)
	c.JSON(http.StatusOK, gin.H{"message": "Producto eliminado"})
}

func GetProductQR(c *gin.Context) {
	id := c.Param("id")
	pid, _ := strconv.ParseInt(id, 10, 64)
	var name string
	if err := db.DB.QueryRow("SELECT name FROM products WHERE id = ?", pid).Scan(&name); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Producto no encontrado"})
		return
	}
	url := "http://localhost:5173/producto/" + id
	c.JSON(http.StatusOK, gin.H{"url": url, "product_name": name})
}
