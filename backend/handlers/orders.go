package handlers

import (
	"net/http"
	"strconv"

	"delcampo/db"
	"delcampo/models"

	"github.com/gin-gonic/gin"
)

func CreateOrder(c *gin.Context) {
	var body struct {
		ClientName    string  `json:"client_name" binding:"required"`
		ClientEmail   string  `json:"client_email" binding:"required"`
		ClientPhone   string  `json:"client_phone"`
		ClientAddress string  `json:"client_address"`
		ProductID     int64   `json:"product_id" binding:"required"`
		Quantity      float64 `json:"quantity" binding:"required"`
		Notes         string  `json:"notes"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Nombre, email, producto y cantidad son requeridos"})
		return
	}

	var price, stock float64
	var unit string
	if err := db.DB.QueryRow("SELECT price, stock, unit FROM products WHERE id = ? AND is_active = 1", body.ProductID).
		Scan(&price, &stock, &unit); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Producto no encontrado"})
		return
	}
	if stock < body.Quantity {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Stock insuficiente. Disponible: " + floatToStr(stock) + " " + unit})
		return
	}

	total := price * body.Quantity
	var clientID *int64
	if user, exists := c.Get("user"); exists {
		id := user.(*models.Claims).ID
		clientID = &id
	}

	res, err := db.DB.Exec(`
		INSERT INTO orders (client_id, client_name, client_email, client_phone, client_address, product_id, quantity, unit_price, total_price, notes)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		clientID, body.ClientName, body.ClientEmail,
		nullStr(body.ClientPhone), nullStr(body.ClientAddress),
		body.ProductID, body.Quantity, price, total, nullStr(body.Notes),
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	db.DB.Exec("UPDATE products SET stock = stock - ? WHERE id = ?", body.Quantity, body.ProductID)
	orderID, _ := res.LastInsertId()

	type OrderResp struct {
		ID          int64             `json:"id"`
		ClientName  string            `json:"client_name"`
		ClientEmail string            `json:"client_email"`
		ProductID   int64             `json:"product_id"`
		Quantity    float64           `json:"quantity"`
		TotalPrice  float64           `json:"total_price"`
		Status      string            `json:"status"`
		CreatedAt   string            `json:"created_at"`
		ProductName string            `json:"product_name"`
		Unit        string            `json:"unit"`
		ImageURL    models.NullString `json:"image_url"`
	}
	var order OrderResp
	db.DB.QueryRow(`SELECT o.id, o.client_name, o.client_email, o.product_id, o.quantity, o.total_price, o.status, o.created_at, p.name, p.unit, p.image_url
		FROM orders o JOIN products p ON o.product_id = p.id WHERE o.id = ?`, orderID).
		Scan(&order.ID, &order.ClientName, &order.ClientEmail, &order.ProductID, &order.Quantity, &order.TotalPrice, &order.Status, &order.CreatedAt, &order.ProductName, &order.Unit, &order.ImageURL)
	c.JSON(http.StatusCreated, order)
}

func GetMyOrders(c *gin.Context) {
	claims := c.MustGet("user").(*models.Claims)
	rows, _ := db.DB.Query(`
		SELECT o.id, o.client_name, o.client_email, o.product_id, o.quantity, o.unit_price, o.total_price, o.status, o.created_at, p.name, p.unit, p.image_url
		FROM orders o JOIN products p ON o.product_id = p.id
		WHERE o.client_id = ? ORDER BY o.created_at DESC`, claims.ID)
	defer rows.Close()
	var orders []map[string]interface{}
	for rows.Next() {
		var id, productID int64
		var clientName, clientEmail, status, createdAt, productName, unit string
		var quantity, unitPrice, totalPrice float64
		var imageURL models.NullString
		rows.Scan(&id, &clientName, &clientEmail, &productID, &quantity, &unitPrice, &totalPrice, &status, &createdAt, &productName, &unit, &imageURL)
		orders = append(orders, map[string]interface{}{
			"id": id, "client_name": clientName, "client_email": clientEmail,
			"product_id": productID, "quantity": quantity, "unit_price": unitPrice,
			"total_price": totalPrice, "status": status, "created_at": createdAt,
			"product_name": productName, "unit": unit, "image_url": imageURL,
		})
	}
	if orders == nil {
		orders = []map[string]interface{}{}
	}
	c.JSON(http.StatusOK, orders)
}

func GetAllOrders(c *gin.Context) {
	rows, _ := db.DB.Query(`
		SELECT o.id, o.client_name, o.client_email, o.client_phone, o.product_id, o.quantity, o.unit_price, o.total_price, o.status, o.created_at, p.name, p.unit, u.name
		FROM orders o JOIN products p ON o.product_id = p.id JOIN users u ON p.producer_id = u.id
		ORDER BY o.created_at DESC`)
	defer rows.Close()
	var orders []map[string]interface{}
	for rows.Next() {
		var id, productID int64
		var clientName, clientEmail, status, createdAt, productName, unit, producerName string
		var clientPhone models.NullString
		var quantity, unitPrice, totalPrice float64
		rows.Scan(&id, &clientName, &clientEmail, &clientPhone, &productID, &quantity, &unitPrice, &totalPrice, &status, &createdAt, &productName, &unit, &producerName)
		orders = append(orders, map[string]interface{}{
			"id": id, "client_name": clientName, "client_email": clientEmail, "client_phone": clientPhone,
			"product_id": productID, "quantity": quantity, "unit_price": unitPrice,
			"total_price": totalPrice, "status": status, "created_at": createdAt,
			"product_name": productName, "unit": unit, "producer_name": producerName,
		})
	}
	if orders == nil {
		orders = []map[string]interface{}{}
	}
	c.JSON(http.StatusOK, orders)
}

func GetProducerOrders(c *gin.Context) {
	claims := c.MustGet("user").(*models.Claims)
	producerID := claims.ID
	rows, _ := db.DB.Query(`
		SELECT o.id, o.client_name, o.client_email, o.client_phone, o.product_id, o.quantity, o.unit_price, o.total_price, o.status, o.created_at, p.name, p.unit, p.image_url
		FROM orders o JOIN products p ON o.product_id = p.id
		WHERE p.producer_id = ? ORDER BY o.created_at DESC`, producerID)
	defer rows.Close()
	var orders []map[string]interface{}
	for rows.Next() {
		var id, productID int64
		var clientName, clientEmail, status, createdAt, productName, unit string
		var clientPhone, imageURL models.NullString
		var quantity, unitPrice, totalPrice float64
		rows.Scan(&id, &clientName, &clientEmail, &clientPhone, &productID, &quantity, &unitPrice, &totalPrice, &status, &createdAt, &productName, &unit, &imageURL)
		orders = append(orders, map[string]interface{}{
			"id": id, "client_name": clientName, "client_email": clientEmail, "client_phone": clientPhone,
			"product_id": productID, "quantity": quantity, "unit_price": unitPrice,
			"total_price": totalPrice, "status": status, "created_at": createdAt,
			"product_name": productName, "unit": unit, "image_url": imageURL,
		})
	}
	if orders == nil {
		orders = []map[string]interface{}{}
	}
	c.JSON(http.StatusOK, orders)
}

func UpdateOrderStatus(c *gin.Context) {
	claims := c.MustGet("user").(*models.Claims)
	var body struct {
		Status string `json:"status" binding:"required"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Estado requerido"})
		return
	}
	validStatuses := map[string]bool{"pendiente": true, "confirmado": true, "en_preparacion": true, "enviado": true, "entregado": true, "cancelado": true}
	if !validStatuses[body.Status] {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Estado inválido"})
		return
	}
	var producerID int64
	if err := db.DB.QueryRow("SELECT p.producer_id FROM orders o JOIN products p ON o.product_id = p.id WHERE o.id = ?", c.Param("id")).Scan(&producerID); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Pedido no encontrado"})
		return
	}
	if claims.Role != "admin" && producerID != claims.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "No puedes modificar este pedido"})
		return
	}
	db.DB.Exec("UPDATE orders SET status = ? WHERE id = ?", body.Status, c.Param("id"))
	c.JSON(http.StatusOK, gin.H{"message": "Estado actualizado", "status": body.Status})
}

func GetAdminStats(c *gin.Context) {
	var totalOrders, totalUsers, totalProducts int
	var totalRevenue float64
	db.DB.QueryRow("SELECT COUNT(*) FROM orders").Scan(&totalOrders)
	db.DB.QueryRow("SELECT COALESCE(SUM(total_price),0) FROM orders").Scan(&totalRevenue)
	db.DB.QueryRow("SELECT COUNT(*) FROM users").Scan(&totalUsers)
	db.DB.QueryRow("SELECT COUNT(*) FROM products WHERE is_active = 1").Scan(&totalProducts)
	c.JSON(http.StatusOK, gin.H{
		"total_orders":   totalOrders,
		"total_revenue":  totalRevenue,
		"total_users":    totalUsers,
		"total_products": totalProducts,
	})
}

func floatToStr(f float64) string {
	if f == float64(int(f)) {
		return strconv.Itoa(int(f))
	}
	return strconv.FormatFloat(f, 'f', 2, 64)
}
