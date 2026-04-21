package main

import (
	"log"
	"os"

	"delcampo/db"
	"delcampo/handlers"
	"delcampo/middleware"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	dbPath := db.DefaultPath()
	if len(os.Args) > 1 {
		dbPath = os.Args[1]
	}
	db.Init(dbPath)

	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173", "http://localhost:3000"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	api := r.Group("/api")

	// Auth
	api.POST("/auth/register", handlers.Register)
	api.POST("/auth/login", handlers.Login)
	api.GET("/auth/me", middleware.Authenticate(), handlers.Me)

	// Productos (públicos)
	api.GET("/products", handlers.GetProducts)
	api.GET("/products/:id", handlers.GetProduct)
	api.GET("/products/:id/qr", handlers.GetProductQR)

	// Productos (protegidos)
	api.POST("/products", middleware.Authenticate(), middleware.RequireRole("producer", "admin"), handlers.CreateProduct)
	api.PUT("/products/:id", middleware.Authenticate(), middleware.RequireRole("producer", "admin"), handlers.UpdateProduct)
	api.DELETE("/products/:id", middleware.Authenticate(), middleware.RequireRole("producer", "admin"), handlers.DeleteProduct)

	// Recetas (públicas)
	api.GET("/recipes/product/:productId", handlers.GetRecipesByProduct)
	api.GET("/recipes/:id", handlers.GetRecipe)

	// Recetas (protegidas)
	api.POST("/recipes", middleware.Authenticate(), middleware.RequireRole("producer", "admin"), handlers.CreateRecipe)
	api.DELETE("/recipes/:id", middleware.Authenticate(), middleware.RequireRole("producer", "admin"), handlers.DeleteRecipe)

	// Consejos (públicos)
	api.GET("/tips/product/:productId", handlers.GetTipsByProduct)

	// Consejos (protegidos)
	api.POST("/tips", middleware.Authenticate(), middleware.RequireRole("producer", "admin"), handlers.CreateTip)
	api.DELETE("/tips/:id", middleware.Authenticate(), middleware.RequireRole("producer", "admin"), handlers.DeleteTip)

	// Perfiles de productores (público)
	api.GET("/farmers/:userId", handlers.GetFarmerProfile)
	api.PUT("/farmers/me/profile", middleware.Authenticate(), middleware.RequireRole("producer", "admin"), handlers.UpdateFarmerProfile)

	// Pedidos
	api.POST("/orders", middleware.OptionalAuth(), handlers.CreateOrder)
	api.GET("/orders/my", middleware.Authenticate(), handlers.GetMyOrders)
	api.GET("/orders/producer/received", middleware.Authenticate(), middleware.RequireRole("producer", "admin"), handlers.GetProducerOrders)
	api.PATCH("/orders/:id/status", middleware.Authenticate(), middleware.RequireRole("producer", "admin"), handlers.UpdateOrderStatus)

	// Admin
	api.GET("/admin/stats", middleware.Authenticate(), middleware.RequireRole("admin"), handlers.GetAdminStats)
	api.GET("/admin/orders", middleware.Authenticate(), middleware.RequireRole("admin"), handlers.GetAllOrders)
	api.GET("/admin/users", middleware.Authenticate(), middleware.RequireRole("admin"), handlers.GetAllUsers)
	api.PUT("/admin/users/:id/role", middleware.Authenticate(), middleware.RequireRole("admin"), handlers.UpdateUserRole)
	api.DELETE("/admin/users/:id", middleware.Authenticate(), middleware.RequireRole("admin"), handlers.DeleteUser)
	api.GET("/admin/products", middleware.Authenticate(), middleware.RequireRole("admin"), handlers.GetAllProductsAdmin)

	log.Println("🌿 Servidor Del Campo a Tu Mesa corriendo en :8080")
	r.Run(":8080")
}
