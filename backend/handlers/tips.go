package handlers

import (
	"net/http"

	"delcampo/db"
	"delcampo/models"

	"github.com/gin-gonic/gin"
)

type TipRow struct {
	ID        int64  `json:"id"`
	ProductID int64  `json:"product_id"`
	Title     string `json:"title"`
	Content   string `json:"content"`
	TipType   string `json:"tip_type"`
}

func GetTipsByProduct(c *gin.Context) {
	rows, err := db.DB.Query("SELECT id, product_id, title, content, tip_type FROM tips WHERE product_id = ?", c.Param("productId"))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()
	var tips []TipRow
	for rows.Next() {
		var t TipRow
		rows.Scan(&t.ID, &t.ProductID, &t.Title, &t.Content, &t.TipType)
		tips = append(tips, t)
	}
	if tips == nil {
		tips = []TipRow{}
	}
	c.JSON(http.StatusOK, tips)
}

func CreateTip(c *gin.Context) {
	claims := c.MustGet("user").(*models.Claims)
	var body struct {
		ProductID int64  `json:"product_id" binding:"required"`
		Title     string `json:"title" binding:"required"`
		Content   string `json:"content" binding:"required"`
		TipType   string `json:"tip_type"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Campos requeridos: product_id, title, content"})
		return
	}
	var producerID int64
	if err := db.DB.QueryRow("SELECT producer_id FROM products WHERE id = ?", body.ProductID).Scan(&producerID); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Producto no encontrado"})
		return
	}
	if claims.Role != "admin" && producerID != claims.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "No puedes agregar consejos a este producto"})
		return
	}
	if body.TipType == "" {
		body.TipType = "almacenamiento"
	}
	res, _ := db.DB.Exec("INSERT INTO tips (product_id, title, content, tip_type) VALUES (?, ?, ?, ?)",
		body.ProductID, body.Title, body.Content, body.TipType)
	id, _ := res.LastInsertId()
	c.JSON(http.StatusCreated, gin.H{"id": id, "message": "Consejo creado"})
}

func DeleteTip(c *gin.Context) {
	claims := c.MustGet("user").(*models.Claims)
	var producerID int64
	if err := db.DB.QueryRow("SELECT p.producer_id FROM tips t JOIN products p ON t.product_id = p.id WHERE t.id = ?", c.Param("id")).Scan(&producerID); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Consejo no encontrado"})
		return
	}
	if claims.Role != "admin" && producerID != claims.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "No puedes eliminar este consejo"})
		return
	}
	db.DB.Exec("DELETE FROM tips WHERE id = ?", c.Param("id"))
	c.JSON(http.StatusOK, gin.H{"message": "Consejo eliminado"})
}
