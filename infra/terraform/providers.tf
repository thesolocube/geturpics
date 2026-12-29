terraform {
  required_version = ">= 1.6.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.100"
    }
  }

  # Décommentez ce bloc une fois le compte de stockage Azure créé pour stocker le state à distance :
  # backend "azurerm" {
  #   resource_group_name  = "rg-eventface-tfstate"
  #   storage_account_name = "steventfacetfstate" # Doit être globalement unique sur Azure
  #   container_name       = "tfstate"
  #   key                  = "eventface.prod.tfstate"
  # }
}

provider "azurerm" {
  features {}
}
