terraform {
  required_version = ">= 1.6.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.100"
    }
  }

  backend "azurerm" {
    resource_group_name  = "rg-eventface-tfstate"
    storage_account_name = "steventfacetfstate"
    container_name       = "tfstate"
    key                  = "eventface.prod.tfstate"
  }
}

provider "azurerm" {
  features {}
}
