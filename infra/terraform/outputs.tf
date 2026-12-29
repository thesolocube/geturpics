output "vm_public_ip" {
  description = "Adresse IP publique de la VM EventFace"
  value       = azurerm_public_ip.vm.ip_address
}

output "resource_group_name" {
  description = "Nom du groupe de ressources Azure"
  value       = azurerm_resource_group.main.name
}
