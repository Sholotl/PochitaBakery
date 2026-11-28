package service;

import repository.PochitaRepository;


public class prueba {
    static void main(String[] args) {

        PochitaRepository repository = new PochitaRepository();
        PochitaBakery bakery = new PochitaBakery(repository);

        bakery.addOrder(true,1, "John Doe", "1234567890", "STRAWBERRY", "Fondant", "Sprinkles", "Round", "Medium", 2, "14-ago-2007");
    }
}
