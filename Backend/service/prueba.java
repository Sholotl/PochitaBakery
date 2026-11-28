package service;

import repository.PochitaRepository;
import model.Order;


public class prueba {
    static void main(String[] args) {

        PochitaRepository repository = new PochitaRepository();
        PochitaBakery bakery = new PochitaBakery(repository);



        
        Order found = bakery.getOrderById(1);
        System.out.println("Orden encontrada ID: " + found.getId());
        System.out.println("Cliente: " + found.getClient().getName() + " (" + found.getClient().getPhone() + ")");
        System.out.println("Pastel: " + found.getCake().getFlavor() + ", " + found.getCake().getSize());
        System.out.println("Entrega: " + found.getDeliveryDate());
        System.out.println("Total: $" + found.getTotalPrice());
        
    }

}