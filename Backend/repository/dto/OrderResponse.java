package repository.dto;
/*
This record describes the JSON the backend sends back for an order.
It is built from an Order with from(), and it includes the total
price, which Gson would not see otherwise because it is calculated
and not stored as a field.
*/

import model.Cake;
import model.Client;
import model.Order;

public record OrderResponse(
    int id,
    ClientData client,
    CakeData cake,
    String deliveryDate,
    double totalPrice
) {

    public record ClientData(int id, String name, String phone) {}

    public record CakeData(
        String flavor,
        String cover,
        String toppings,
        String shape,
        String size,
        int floors
    ) {}

    public static OrderResponse from(Order order) {
        Client c = order.getClient();
        Cake k = order.getCake();

        return new OrderResponse(
            order.getId(),
            new ClientData(c.getId(), c.getName(), c.getPhone()),
            new CakeData(k.getFlavor(), k.getCover(), k.getToppings(),
                         k.getShape(), k.getSize(), k.getFloors()),
            order.getDeliveryDate(),
            order.getTotalPrice()
        );
    }
}