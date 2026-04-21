package db

import (
	"log"

	"golang.org/x/crypto/bcrypt"
)

func Seed() {
	var count int
	DB.QueryRow("SELECT COUNT(*) FROM users").Scan(&count)
	if count > 0 {
		return
	}

	hash := func(p string) string {
		b, _ := bcrypt.GenerateFromPassword([]byte(p), 10)
		return string(b)
	}

	insertUser := func(name, email, password, role, phone string) int64 {
		res, err := DB.Exec(
			"INSERT INTO users (name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, ?)",
			name, email, hash(password), role, phone,
		)
		if err != nil {
			log.Printf("Error insertando usuario %s: %v", email, err)
			return 0
		}
		id, _ := res.LastInsertId()
		return id
	}

	adminID := insertUser("Administrador", "admin@delcampo.co", "admin123", "admin", "3001234567")
	carlosID := insertUser("Carlos García", "carlos@fincalaesperanza.co", "prod123", "producer", "3109876543")
	mariaID := insertUser("María López", "maria@fincasantaelena.co", "prod123", "producer", "3157654321")
	andresID := insertUser("Andrés Bedoya", "andres@lafinca.co", "prod123", "producer", "3143210987")
	insertUser("Cliente Demo", "cliente@test.co", "cliente123", "client", "3001111111")
	_ = adminID

	insertFarmer := func(userID int64, farmName, location, region, bio string, founded int, photo string) {
		DB.Exec(
			"INSERT INTO farmer_profiles (user_id, farm_name, location, region, bio, founded_year, photo_url) VALUES (?, ?, ?, ?, ?, ?, ?)",
			userID, farmName, location, region, bio, founded, photo,
		)
	}

	insertFarmer(carlosID, "Finca La Esperanza", "Fresno, Tolima", "Tolima",
		"Soy Carlos García, agricultor de tercera generación en Fresno, Tolima. Desde los 12 años aprendí de mi abuelo el arte del cultivo del mango y los cítricos. Mi finca de 15 hectáreas produce frutos con el sabor que solo da la tierra tolimense, bañada por el río Guarinó. Creemos en una agricultura limpia, sin exceso de químicos, respetando los tiempos de la naturaleza.",
		1978, "https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?w=400")

	insertFarmer(mariaID, "Finca Santa Elena", "Sibaté, Cundinamarca", "Cundinamarca",
		"María López lleva más de 20 años cultivando fresas y mora en las tierras frescas de Sibaté. Su finca familiar es reconocida en la región por producir frutas de sabor excepcional sin el uso de pesticidas agresivos. María lidera un grupo de 8 mujeres agricultoras de su vereda, quienes juntas han mejorado sus prácticas y accedido directamente al mercado urbano.",
		2001, "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400")

	insertFarmer(andresID, "Finca El Paraíso", "Carepa, Antioquia", "Antioquia",
		"Andrés Bedoya creció entre plataneras y piñales en el Urabá antioqueño. Con estudios en agronomía y el conocimiento heredado de sus padres, maneja su finca de 25 hectáreas aplicando técnicas de agricultura sostenible. Es referente en su municipio por exportar banano bocadillo de calidad premium y por su programa de empleo a familias locales.",
		1995, "https://images.unsplash.com/photo-1566513542733-b61038c9edcb?w=400")

	insertProduct := func(producerID int64, name, desc string, price, stock float64, unit, harvest, region, category, image string) int64 {
		res, _ := DB.Exec(
			"INSERT INTO products (producer_id, name, description, price, stock, unit, harvest_date, origin_region, category, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
			producerID, name, desc, price, stock, unit, harvest, region, category, image,
		)
		id, _ := res.LastInsertId()
		return id
	}

	mangoID := insertProduct(carlosID, "Mango Tommy Atkins",
		"Mango de variedad Tommy Atkins cultivado en los cálidos valles del Tolima. Carnoso, dulce y con aroma intenso. Ideal para jugos, postres o consumo directo. Sin uso de agroquímicos en las últimas 4 semanas antes de cosecha.",
		4500, 200, "kg", "2026-04-15", "Fresno, Tolima", "fruta",
		"https://images.unsplash.com/photo-1553279768-865429fa0078?w=600")

	maracuyaID := insertProduct(carlosID, "Maracuyá Amarillo",
		"Maracuyá de pulpa abundante y sabor ácido-dulce intenso. Perfecto para jugos, cocteles y recetas gourmet. Cultivado a 900 msnm en Fresno, Tolima.",
		6000, 80, "kg", "2026-04-10", "Fresno, Tolima", "fruta",
		"https://images.unsplash.com/photo-1604495772376-9657f0035b9b?w=600")

	limonID := insertProduct(carlosID, "Limón Tahití",
		"Limón sin semillas, muy jugoso y aromático. Cultivado en clima cálido a 800 msnm. Excelente rendimiento en jugo, cocina y bebidas.",
		3500, 150, "kg", "2026-04-18", "Fresno, Tolima", "fruta",
		"https://images.unsplash.com/photo-1587252537745-84b5c9a5a3f4?w=600")

	naranjaID := insertProduct(carlosID, "Naranja Valencia",
		"Naranja jugosa de variedad Valencia, con alta concentración de vitamina C. De sabor dulce y piel fina. Perfecta para consumo directo o preparar el mejor jugo natural.",
		3000, 300, "kg", "2026-04-12", "Fresno, Tolima", "fruta",
		"https://images.unsplash.com/photo-1547514701-42782101795e?w=600")

	fresaID := insertProduct(mariaID, "Fresa de Sibaté",
		"Fresa cultivada en las alturas de Sibaté (2.600 msnm). Su clima frío y suelo negro le dan un sabor dulce y ácido inigualable. Recogida a mano el mismo día del despacho.",
		8000, 60, "kg", "2026-04-19", "Sibaté, Cundinamarca", "fruta",
		"https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=600")

	moraID := insertProduct(mariaID, "Mora de Castilla",
		"Mora negra y jugosa, propia de la sabana cundinamarquesa. Rica en antioxidantes y vitamina C. Ideal para mermeladas, jugos y postres.",
		7500, 50, "kg", "2026-04-17", "Sibaté, Cundinamarca", "fruta",
		"https://images.unsplash.com/photo-1498557850523-fd3d118b962e?w=600")

	tomateID := insertProduct(mariaID, "Tomate de Árbol",
		"Fruta exótica de color rojo-naranja con sabor agridulce. Alta en pectina, ideal para mermeladas, jugos y salsas. Cosechado en las laderas de Sibaté.",
		5000, 90, "kg", "2026-04-16", "Sibaté, Cundinamarca", "fruta",
		"https://images.unsplash.com/photo-1601493700630-987b61d2ee4b?w=600")

	aguacateID := insertProduct(mariaID, "Aguacate Hass",
		"Aguacate Hass de textura cremosa y sabor mantecoso. Cultivado en Sibaté a 1.800 msnm en suelos volcánicos. Rico en grasas saludables, vitamina E y potasio.",
		9000, 120, "kg", "2026-04-14", "Sibaté, Cundinamarca", "fruta",
		"https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=600")

	bananoID := insertProduct(andresID, "Banano Bocadillo",
		"Pequeño banano de sabor concentrado e intensamente dulce. Famoso en el Urabá antioqueño. Libre de pesticidas residuales según protocolo de finca.",
		2500, 250, "kg", "2026-04-13", "Carepa, Antioquia", "fruta",
		"https://images.unsplash.com/photo-1528825871115-3581a5387919?w=600")

	pinaID := insertProduct(andresID, "Piña Gold",
		"Piña de variedad Gold, extraordinariamente dulce con bajo nivel de acidez. Cultivada en el cálido Urabá. Excelente para jugos tropicales y cocina.",
		5500, 70, "unidad", "2026-04-11", "Carepa, Antioquia", "fruta",
		"https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=600")

	insertRecipe := func(productID int64, title, desc, ingredients, steps string, prep, servings int, difficulty, image string) {
		DB.Exec(
			"INSERT INTO recipes (product_id, title, description, ingredients, steps, prep_time, servings, difficulty, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
			productID, title, desc, ingredients, steps, prep, servings, difficulty, image,
		)
	}

	// Recetas Mango
	insertRecipe(mangoID, "Jugo de Mango Natural", "Refresco clásico colombiano con todo el sabor del mango tolimense.",
		`["2 mangos maduros pelados y picados","500 ml de agua fría","2 cucharadas de azúcar al gusto","Hielo al gusto","Jugo de ½ limón"]`,
		`["Pelar y picar los mangos en cubos grandes.","Licuar los mangos con la mitad del agua.","Agregar el resto del agua, azúcar y jugo de limón.","Colar si prefiere textura más suave.","Servir bien frío con hielo."]`,
		10, 4, "Fácil", "https://images.unsplash.com/photo-1546173159-315724a31696?w=600")

	insertRecipe(mangoID, "Ensalada Tropical de Mango", "Ensalada fresca con mango, pepino y chile.",
		`["1 mango grande firme en cubos","½ pepino cohombro en rodajas","¼ cebolla morada en juliana fina","1 chile jalapeño picado (opcional)","Jugo de 1 limón","Sal, pimienta y cilantro al gusto"]`,
		`["Pelar y cortar el mango en cubos medianos.","Mezclar con pepino, cebolla y chile.","Aderezar con jugo de limón, sal y pimienta.","Refrigerar 15 minutos.","Decorar con cilantro fresco picado."]`,
		20, 2, "Fácil", "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600")

	insertRecipe(mangoID, "Mousse de Mango", "Postre cremoso y ligero, perfecto para ocasiones especiales.",
		`["2 mangos maduros grandes","200 ml de crema de leche","3 cucharadas de azúcar glass","1 cucharadita de jugo de limón","Gelatina sin sabor 7g","3 cucharadas de agua caliente"]`,
		`["Licuar la pulpa de mango con azúcar y limón.","Disolver la gelatina en agua caliente y mezclar con el puré.","Batir la crema a picos suaves.","Incorporar la crema al puré con movimientos envolventes.","Refrigerar al menos 2 horas.","Servir decorado con mango fresco."]`,
		30, 6, "Media", "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=600")

	// Recetas Fresa
	insertRecipe(fresaID, "Mermelada de Fresa Casera", "Mermelada artesanal sin conservantes.",
		`["500g de fresas limpias","300g de azúcar","Jugo de 1 limón","1 rama de canela (opcional)"]`,
		`["Cortar las fresas en mitades.","Mezclar con azúcar y limón, reposar 30 min.","Llevar a fuego medio sin dejar de mezclar.","Cocinar 25-30 minutos hasta espesar.","Envasar en frascos esterilizados calientes."]`,
		60, 8, "Media", "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=600")

	insertRecipe(fresaID, "Batido de Fresa con Leche", "El batido más colombiano. Cremoso y lleno de vitaminas.",
		`["200g de fresas frescas","250 ml de leche entera fría","2 cucharadas de azúcar o miel","½ taza de yogur natural (opcional)","Hielo al gusto"]`,
		`["Lavar bien las fresas y retirar las hojas.","Licuar las fresas con la leche y azúcar.","Agregar yogur para mayor cremosidad.","Añadir hielo y licuar nuevamente.","Servir decorado con una fresa entera."]`,
		5, 2, "Fácil", "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600")

	insertRecipe(fresaID, "Pavlova con Fresas", "Postre elegante de merengue con crema y fresas frescas.",
		`["4 claras de huevo","250g de azúcar glass","1 cucharadita de vinagre blanco","1 cucharadita de maicena","300 ml de crema de leche","300g de fresas frescas"]`,
		`["Batir claras a punto de nieve, agregar azúcar poco a poco.","Incorporar vinagre y maicena suavemente.","Hornear a 120°C por 1h30m en papel encerado.","Dejar enfriar en horno apagado.","Cubrir con crema batida y decorar con fresas."]`,
		120, 8, "Difícil", "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600")

	// Recetas Aguacate
	insertRecipe(aguacateID, "Guacamole Colombiano", "El guacamole clásico con toque colombiano.",
		`["2 aguacates Hass maduros","1 tomate chonto picado","¼ cebolla cabezona blanca picada","1 diente de ajo machacado","Jugo de 1 limón","Cilantro fresco al gusto","Sal y pimienta negra"]`,
		`["Extraer la pulpa de los aguacates.","Machacar hasta obtener la textura deseada.","Incorporar tomate, cebolla y ajo.","Agregar jugo de limón, sal y pimienta.","Servir con tostadas o patacones."]`,
		15, 4, "Fácil", "https://images.unsplash.com/photo-1519310194550-da02b3af289e?w=600")

	insertRecipe(aguacateID, "Tostadas con Aguacate y Huevo", "Desayuno nutritivo y moderno.",
		`["2 rebanadas de pan campesino","1 aguacate Hass maduro","2 huevos","Jugo de ½ limón","Sal en escamas","Chile rojo en polvo"]`,
		`["Tostar el pan hasta que quede crujiente.","Machacar el aguacate con limón y sal.","Untar el aguacate sobre las tostadas.","Cocinar los huevos al gusto.","Colocar el huevo sobre el aguacate.","Terminar con sal en escamas y chile."]`,
		15, 2, "Fácil", "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600")

	// Recetas Maracuyá
	insertRecipe(maracuyaID, "Jugo de Maracuyá con Leche", "Bebida tropical cremosa y refrescante.",
		`["4 maracuyás maduros","500 ml de leche fría","4 cucharadas de azúcar","Hielo al gusto"]`,
		`["Abrir los maracuyás y extraer la pulpa.","Licuar la pulpa con la leche y azúcar.","Colar para retirar semillas.","Servir sobre hielo en vasos altos."]`,
		10, 4, "Fácil", "https://images.unsplash.com/photo-1601493700631-2851143ee973?w=600")

	insertRecipe(maracuyaID, "Mousse de Maracuyá", "Postre tropical ligero y elegante.",
		`["Pulpa de 6 maracuyás","200 ml de crema de leche","1 lata de leche condensada","1 sobre de gelatina sin sabor","3 cucharadas de agua caliente"]`,
		`["Disolver la gelatina en agua caliente.","Licuar la pulpa con la leche condensada.","Incorporar la gelatina a la mezcla.","Batir la crema y mezclar con movimientos envolventes.","Refrigerar mínimo 4 horas."]`,
		30, 8, "Media", "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600")

	// Recetas Mora
	insertRecipe(moraID, "Mermelada de Mora Artesanal", "Mermelada intensa y colorida.",
		`["500g de mora limpia","300g de azúcar","Jugo de 1 limón"]`,
		`["Mezclar la mora con azúcar y limón.","Dejar macerar 30 minutos.","Cocinar a fuego medio removiendo.","Reducir hasta espesar (aprox 30 min).","Envasar caliente en frascos esterilizados."]`,
		70, 8, "Fácil", "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=600")

	insertRecipe(moraID, "Cheesecake de Mora sin Horno", "Postre frío cremoso con salsa de mora.",
		`["200g de galletas de vainilla molidas","100g de mantequilla derretida","400g de queso crema","200 ml de crema de leche","4 cucharadas de azúcar glass","200g de mora para la salsa"]`,
		`["Mezclar galletas con mantequilla y presionar en molde.","Refrigerar la base 30 minutos.","Batir queso crema con azúcar.","Incorporar la crema batida.","Verter sobre la base y refrigerar 4 horas.","Cubrir con salsa de mora cocida."]`,
		60, 10, "Media", "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600")

	// Recetas Banano
	insertRecipe(bananoID, "Pancakes de Banano", "Pancakes esponjosos sin azúcar añadida.",
		`["2 bananos bocadillo muy maduros","2 huevos","½ taza de avena en hojuelas","Pizca de canela","Aceite de coco para cocinar"]`,
		`["Machacar los bananos hasta obtener un puré.","Batir los huevos e incorporar al puré.","Agregar avena y canela.","Cocinar porciones en sartén con aceite de coco.","Servir con frutas frescas y miel."]`,
		20, 2, "Fácil", "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600")

	insertRecipe(bananoID, "Pan de Banano Casero", "Pan húmedo y esponjoso, clásico colombiano.",
		`["3 bananos bocadillo maduros machacados","2 tazas de harina de trigo","1 taza de azúcar","½ taza de mantequilla derretida","2 huevos","1 cucharadita de bicarbonato","1 cucharadita de canela"]`,
		`["Precalentar el horno a 175°C.","Batir mantequilla con azúcar.","Incorporar huevos de uno en uno.","Agregar puré de banano.","Añadir harina, bicarbonato y canela.","Hornear en molde engrasado 55-60 minutos."]`,
		90, 8, "Media", "https://images.unsplash.com/photo-1606101273945-e9eba92c2a8b?w=600")

	// Recetas Piña
	insertRecipe(pinaID, "Jugo de Piña con Jengibre", "Bebida digestiva y antiinflamatoria.",
		`["½ piña Gold pelada y troceada","1 trozo de jengibre fresco (2 cm)","500 ml de agua fría","Jugo de ½ limón","Menta fresca"]`,
		`["Pelar y cortar la piña en cubos.","Licuar con agua y jengibre pelado.","Colar para obtener jugo limpio.","Agregar limón al gusto.","Servir frío con hojas de menta."]`,
		10, 4, "Fácil", "https://images.unsplash.com/photo-1550259979-ed79b48d2a30?w=600")

	insertRecipe(pinaID, "Piña Asada con Canela", "Postre sencillo y espectacular.",
		`["4 rodajas gruesas de piña Gold","2 cucharadas de mantequilla","3 cucharadas de panela o azúcar morena","1 cucharadita de canela en polvo","Helado de vainilla para acompañar"]`,
		`["Calentar una plancha a fuego medio-alto.","Derretir la mantequilla.","Mezclar panela con canela y espolvorear sobre la piña.","Asar 3-4 minutos por lado hasta caramelizar.","Servir con helado de vainilla."]`,
		15, 4, "Fácil", "https://images.unsplash.com/photo-1490885578174-acda8905c2c6?w=600")

	// Recetas Limón
	insertRecipe(limonID, "Limonada de Coco", "La famosa limonada de coco colombiana.",
		`["4 limones tahití (jugo)","200 ml de leche de coco","100 ml de agua con gas","3 cucharadas de azúcar","Hielo abundante"]`,
		`["Exprimir los limones.","Licuar jugo, leche de coco, azúcar e hielo.","Licuar hasta que quede espumoso.","Servir con agua con gas al final.","Decorar con rodaja de limón."]`,
		10, 2, "Fácil", "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=600")

	// Recetas Naranja
	insertRecipe(naranjaID, "Jugo de Naranja Natural", "El desayuno colombiano por excelencia.",
		`["6 naranjas Valencia frescas","Hielo al gusto","Pizca de sal (opcional)"]`,
		`["Lavar bien las naranjas.","Partir por la mitad y exprimir.","Colar si desea retirar la pulpa.","Servir inmediatamente con hielo."]`,
		5, 2, "Fácil", "https://images.unsplash.com/photo-1584936795521-efed7d792a65?w=600")

	insertRecipe(naranjaID, "Pollo en Salsa de Naranja", "Pollo agridulce con naranja fresca y miel.",
		`["4 muslos de pollo","Jugo de 4 naranjas Valencia","Ralladura de 1 naranja","2 cucharadas de miel","2 dientes de ajo","1 cucharada de salsa soya"]`,
		`["Salpimentar el pollo y dorar.","Mezclar jugo, ralladura, miel, ajo y soya.","Verter la salsa sobre el pollo.","Cocinar 25-30 minutos.","Servir con arroz blanco."]`,
		45, 4, "Media", "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=600")

	// Recetas Tomate de árbol
	insertRecipe(tomateID, "Jugo de Tomate de Árbol", "Bebida exótica y nutritiva andina.",
		`["4 tomates de árbol maduros","250 ml de agua","2 cucharadas de azúcar","Hielo"]`,
		`["Partir los tomates y extraer la pulpa.","Licuar con agua y azúcar.","Colar para retirar piel y semillas.","Servir frío con hielo."]`,
		10, 2, "Fácil", "")

	insertRecipe(tomateID, "Mermelada de Tomate de Árbol", "Mermelada exótica con sabor único.",
		`["500g de tomate de árbol pelado","250g de azúcar","Jugo de 1 limón","1 rama de canela"]`,
		`["Pelar y picar los tomates.","Cocinar con azúcar y limón a fuego bajo 45 min.","Agregar canela y continuar 10 minutos.","Envasar en frascos esterilizados."]`,
		60, 6, "Media", "")

	insertTip := func(productID int64, title, content, tipType string) {
		DB.Exec("INSERT INTO tips (product_id, title, content, tip_type) VALUES (?, ?, ?, ?)",
			productID, title, content, tipType)
	}

	// Tips Mango
	insertTip(mangoID, "Cómo madurar el mango más rápido", "Envuelve el mango en papel periódico o colócalo en una bolsa con una manzana. El gas etileno que emite la manzana acelera la maduración. En 1-2 días tendrás tu mango en punto perfecto.", "almacenamiento")
	insertTip(mangoID, "Cómo pelar el mango sin ensuciar", "Corta los dos lados planos del mango sin llegar al hueso. Haz cortes en cuadrícula sin llegar a la piel y voltea el trozo. Los cubos se desprenden fácilmente.", "cocina")
	insertTip(mangoID, "Beneficios del mango", "El mango es rico en vitamina C, vitamina A, folatos y fibra dietética. Un mango mediano cubre el 100% de tu vitamina C diaria.", "salud")
	insertTip(mangoID, "Conservar mango pelado", "Guarda el mango pelado en recipiente hermético con jugo de limón en nevera hasta 3 días.", "almacenamiento")

	// Tips Fresa
	insertTip(fresaID, "No lavar antes de guardar", "Lavar las fresas antes de refrigerarlas acelera su descomposición. Guárdalas secas y lávalas solo antes de consumirlas. Así duran hasta 5 días.", "almacenamiento")
	insertTip(fresaID, "Cómo saber si está en su punto", "La fresa perfecta es completamente roja, firme pero no dura, y aromática. Si huele intensamente a fresa, está en su mejor momento.", "cocina")
	insertTip(fresaID, "Fresas y vitamina C", "Las fresas de Sibaté contienen más vitamina C que las naranjas por peso. También son ricas en manganeso, folatos y antioxidantes.", "salud")

	// Tips Aguacate
	insertTip(aguacateID, "Evitar oxidación", "Guarda el aguacate cortado con su semilla, cubre con plástico directo a la pulpa y añade unas gotas de limón. Dura hasta 2 días.", "almacenamiento")
	insertTip(aguacateID, "Madurar aguacate en casa", "Envuelve el aguacate duro en papel de aluminio y hornea a 90°C por 10-15 min, o colócalo en bolsa con manzana 2-3 días.", "almacenamiento")
	insertTip(aguacateID, "Grasas saludables", "El aguacate Hass es rico en ácido oleico, potasio, magnesio y vitamina K. Una fuente excepcional de nutrientes para el corazón.", "salud")

	// Tips Maracuyá
	insertTip(maracuyaID, "El arrugado es el más dulce", "Contrario a la intuición, el maracuyá más arrugado y liviano es el más maduro y dulce. La piel lisa indica que aún falta madurar.", "almacenamiento")
	insertTip(maracuyaID, "Congelar pulpa", "Extrae la pulpa y congélala en bandejas de hielo. Cada cubo equivale a 1 maracuyá. Tendrás pulpa lista todo el año.", "almacenamiento")
	insertTip(maracuyaID, "Propiedades calmantes", "El maracuyá contiene compuestos naturales con efecto ansiolítico. El té de hojas se usa en Colombia para mejorar el sueño.", "salud")

	// Tips Mora
	insertTip(moraID, "Congelar mora", "Lava y seca bien la mora. Congela en una sola capa 2 horas, luego transfiere a bolsa hermética. Dura hasta 6 meses.", "almacenamiento")
	insertTip(moraID, "Potencia antioxidante", "La mora de castilla tiene uno de los índices ORAC más altos. Sus antocianinas tienen propiedades antiinflamatorias y protegen el sistema cardiovascular.", "salud")

	// Tips Banano
	insertTip(bananoID, "Cuelga tus bananos", "Colgar los bananos del tallo retrasa la maduración y evita el contacto entre frutos. Evita la cercanía con otras frutas maduras.", "almacenamiento")
	insertTip(bananoID, "El banano perfecto para cada uso", "Verde: para cocinar y freír. Amarillo: consumo fresco y batidos. Con manchas: perfecto para recetas horneadas, aporta más dulzor.", "cocina")
	insertTip(bananoID, "Energía natural", "El banano bocadillo aporta energía rápida y sostenida. Su mezcla de glucosa, fructosa y fibra evita los picos de azúcar. Ideal antes del ejercicio.", "salud")

	// Tips Piña
	insertTip(pinaID, "Cómo saber si está lista", "Jala una hoja del centro: si sale fácilmente, está madura. Toca la base: si está ligeramente blanda y huele dulce, perfecta.", "almacenamiento")
	insertTip(pinaID, "Bromelina: la enzima prodigiosa", "La piña contiene bromelina, que ayuda a digerir proteínas y tiene propiedades antiinflamatorias. Ideal después de comidas proteicas.", "salud")

	// Tips Limón
	insertTip(limonID, "Más jugo del limón", "Rueda el limón sobre la mesa presionando, o ponlo 10 segundos en microondas. Obtendrás hasta un 40% más de jugo.", "cocina")
	insertTip(limonID, "Vitamina C y defensas", "El limón tahití tiene alta vitamina C y flavonoides antioxidantes. Agua tibia con limón en ayunas activa el sistema digestivo.", "salud")

	// Tips Naranja
	insertTip(naranjaID, "Naranja: nevera vs ambiente", "Duran 1 semana a temperatura ambiente y hasta 4 semanas en nevera. El frío preserva la vitamina C.", "almacenamiento")
	insertTip(naranjaID, "El blanco tiene nutrientes", "La parte blanca entre la piel y el gajo es rica en pectina y bioflavonoides que potencian la absorción de vitamina C.", "salud")

	// Tips Tomate árbol
	insertTip(tomateID, "Pelar fácilmente", "Haz un corte en cruz en la punta, sumerge en agua hirviendo 30 segundos. Pasa a agua fría. La piel se desprende con los dedos.", "cocina")
	insertTip(tomateID, "Propiedades del tomate de árbol", "Alto en vitaminas C, A, B6 y E. También contiene hierro, calcio y fósforo. Beneficioso para la vista y el sistema inmune.", "salud")

	log.Println("✅ Datos de prueba insertados")
}
