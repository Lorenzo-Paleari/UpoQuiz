-- MySQL dump 10.13  Distrib 8.0.38, for Win64 (x86_64)
--
-- Host: localhost    Database: quiz_app_db
-- ------------------------------------------------------
-- Server version	8.0.39

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `answers`
--

DROP TABLE IF EXISTS `answers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `answers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `question_id` int DEFAULT NULL,
  `answer_text` text NOT NULL,
  `is_correct` tinyint(1) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `answers_ibfk_1` (`question_id`),
  CONSTRAINT `answers_ibfk_1` FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=65 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `answers`
--

LOCK TABLES `answers` WRITE;
/*!40000 ALTER TABLE `answers` DISABLE KEYS */;
INSERT INTO `answers` VALUES (1,1,'HTML',1),(2,1,'CSS',0),(3,1,'JavaScript',0),(4,1,'PHP',0),(5,2,'Windows',0),(6,2,'macOS',0),(7,2,'Linux',0),(8,2,'Oracle',1),(9,3,'Bubble Sort',0),(10,3,'Insertion Sort',0),(11,3,'Quick Sort',1),(12,3,'Selection Sort',0),(13,4,'Hyper Text Transfer Protocol',1),(14,4,'High Tech Transfer Protocol',0),(15,4,'Hyper Transfer Text Protocol',0),(16,4,'High Transfer Tech Protocol',0),(17,5,'text-color',0),(18,5,'font-color',0),(19,5,'color',1),(20,5,'text-style',0),(21,6,'React',0),(22,6,'Angular',0),(23,6,'Vue',0),(24,6,'Java',1),(25,7,'Central Processing Unit',1),(26,7,'Computer Personal Unit',0),(27,7,'Central Personal Unit',0),(28,7,'Computer Processing Unit',0),(29,8,'File System',0),(30,8,'Memory Manager',1),(31,8,'CPU Scheduler',0),(32,8,'Device Driver',0),(33,9,'Il caso migliore',0),(34,9,'Il caso peggiore',1),(35,9,'Il caso medio',0),(36,9,'La complessità spaziale',0),(37,10,'Coda',0),(38,10,'Pila',1),(39,10,'Lista',0),(40,10,'Albero',0),(41,11,'Livello di trasporto',0),(42,11,'Livello di rete',1),(43,11,'Livello di collegamento',0),(44,11,'Livello applicativo',0),(45,12,'HTTP',0),(46,12,'FTP',0),(47,12,'SMTP',1),(48,12,'TCP',0),(57,15,'FTP',0),(58,15,'SSH',0),(59,15,'HTTP/HTTPS',1),(60,15,'POP3',0),(61,16,'Caricare immagini in una pagina web',0),(62,16,'Collegare file esterni come CSS o JavaScript',0),(63,16,'Creare un\'interfaccia per inviare dati al server',1),(64,16,'Inserire script lato server',0);
/*!40000 ALTER TABLE `answers` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-01-25 18:49:02
