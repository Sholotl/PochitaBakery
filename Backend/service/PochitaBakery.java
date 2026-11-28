/*-------
This class handles the business logic for clients and orders,
validating data before calling PochitaRepository.
-------*/

package service;

import model.Cake;
import model.Client;
import model.Order;
import repository.PochitaRepository;

public class PochitaBakery {
    private final PochitaRepository repository;

    public PochitaBakery(PochitaRepository repository) {
        this.repository = repository;
    }

    /* __________________________________________________________
    Adds a new order for either a new or an existing client. 
    Cake and delivery date validations are handled by the frontend.
    clientId default = 0
    ___________________________________________________________ */ 

    public Order addOrder(
                    boolean newClient, int clientId, String name, String phone,
                    String flavor, String cover, String toppings,
                    String shape, String size, int floors, String deliveryDate) 
    {
        Client client;
        Cake cake; 

        if (newClient) 
           { client = addClient(name, phone); }
        else 
        {
            client = repository.findClientById(clientId);
            if (client == null) 
                { throw new IllegalArgumentException("Client ID does not match any existing client."); }
        } 

        cake = new Cake(flavor, cover, toppings, shape, size, floors);
        
        return repository.insertOrder(client, cake, deliveryDate.trim());
    } 


    /* __________________________________________________________
    Adds a new client, validating that name and phone are present
    and checking that the client is not already registered.
    ___________________________________________________________ */
    private Client addClient(String name, String phone) 
    {
        if (name == null || name.isBlank() || phone == null || phone.isBlank()) 
            { throw new IllegalArgumentException("Name and phone are required."); }

        String cleanName = name.trim();
        String cleanPhone = phone.trim();

        if (repository.clientExists(cleanName, cleanPhone)) 
            { throw new IllegalArgumentException("Client is already registered."); }

        return repository.insertClient(cleanName, cleanPhone);
    }

    /* __________________________________________________________
    Deletes an order by its ID.
    Throws an exception if no order exists with that ID.
    ___________________________________________________________ */

    public void deleteOrder(int orderId) 
    {
        if (!repository.dropOrder(orderId)) 
            { throw new IllegalArgumentException("Order ID does not match any existing order."); }
    } 


    /* __________________________________________________________
    Deletes a client and all of their orders by client ID.
    Throws an exception if no client exists with that ID.
    ___________________________________________________________ */

    public void deleteClient(int clientId) 
    {
        if (!repository.dropClient(clientId)) 
            { throw new IllegalArgumentException("Client ID does not match any existing client."); }
    }
    
    /* __________________________________________________________
    Returns an order by its ID.
    Throws an exception if no order exists with that ID.
    ___________________________________________________________ */
    public Order getOrderById(int orderId) 
    {
        Order order = repository.findOrderById(orderId);
        if (order == null) 
            { throw new IllegalArgumentException("Order ID does not match any existing order."); }
        return order;
    }
}