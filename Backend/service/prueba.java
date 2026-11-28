package service;

import repository.PochitaRepository;


public class prueba {
    static void main(String[] args) {

        PochitaRepository repository = new PochitaRepository();
        PochitaBakery bakery = new PochitaBakery(repository);

        bakery.deleteClient(1);;
    }
}
