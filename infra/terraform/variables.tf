variable "location" {
  description = "Région Azure de déploiement"
  type        = string
  default     = "francecentral"
}

variable "project_name" {
  description = "Nom du projet utilisé pour le nommage des ressources"
  type        = string
  default     = "eventface"
}

variable "admin_username" {
  description = "Nom d'utilisateur administrateur SSH de la VM"
  type        = string
  default     = "azureuser"
}

variable "ssh_public_key" {
  description = "Clé publique SSH pour l'accès à la VM"
  type        = string
  sensitive   = true
}

variable "allowed_ssh_cidr" {
  description = "Plage CIDR autorisée pour l'accès SSH (port 22), ex: 203.0.113.10/32"
  type        = string
}

variable "vm_size" {
  description = "Taille de la VM Azure (minimum recommandé pour Docker + InsightFace)"
  type        = string
  default     = "Standard_B2ms"
}
