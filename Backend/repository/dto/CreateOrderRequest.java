package repository.dto;

/*
This record describes the JSON the frontend sends to create an order.
Field names match the parameters of PochitaBakery.addOrder(), so the
controller can pass them directly. Missing JSON fields become
false, 0 or null.
*/

public record CreateOrderRequest(
    boolean newClient,
    int clientId,
    String name,
    String phone,
    String flavor,
    String cover,
    String toppings,
    String shape,
    String size,
    int floors,
    String deliveryDate
) {}