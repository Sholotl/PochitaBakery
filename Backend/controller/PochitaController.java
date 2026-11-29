package controller;
/*
This class exposes PochitaBakery through a simple HTTP API using the
HTTP server included in the JDK. It only translates between HTTP and
the service: it reads the request, calls PochitaBakery and sends the
response as JSON. Business logic stays in the service.

Endpoints:
  POST   /orders        -> creates an order        (201)
  GET    /orders/{id}   -> returns an order        (200)
  DELETE /orders/{id}   -> deletes an order        (204)
  DELETE /clients/{id}  -> deletes a client        (204)
*/

import com.google.gson.Gson;
import com.google.gson.JsonSyntaxException;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import controller.dto.CreateOrderRequest;
import controller.dto.OrderResponse;
import model.Order;
import repository.PochitaRepository;
import service.NotFoundException;
import service.PochitaBakery;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Map;

public class PochitaController {
    private static final int PORT = 8080;

    private final Gson gson = new Gson();
    private final PochitaBakery bakery;

    public PochitaController(PochitaBakery bakery) {
        this.bakery = bakery;
    }

    //============= Application entry point =============
    public static void main(String[] args) throws IOException {
        PochitaBakery bakery = new PochitaBakery(new PochitaRepository());
        new PochitaController(bakery).start();
    }

    private void start() throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);
        server.createContext("/", this::handle);
        server.start();
        System.out.println("Server running at http://localhost:" + PORT);
    }
    //===================================================

    /* __________________________________________________________
    Single entry point for every request: adds CORS headers,
    answers preflight requests, routes the request and turns
    exceptions into HTTP error responses.
    ___________________________________________________________ */
    private void handle(HttpExchange ex) throws IOException
    {
        addCorsHeaders(ex);

        try {
            if (ex.getRequestMethod().equals("OPTIONS"))
                { ex.sendResponseHeaders(204, -1); ex.close(); return; }

            route(ex);

        } catch (NotFoundException e) {
            sendError(ex, 404, e.getMessage());

        } catch (IllegalArgumentException | JsonSyntaxException e) {
            // Includes NumberFormatException (id in the URL is not a number)
            sendError(ex, 400, e.getMessage());

        } catch (Exception e) {
            e.printStackTrace();
            sendError(ex, 500, "Internal error");
        }
    }

    /* __________________________________________________________
    Chooses which endpoint to run based on HTTP method and path.
    ___________________________________________________________ */
    private void route(HttpExchange ex) throws IOException
    {
        String method = ex.getRequestMethod();
        String path = ex.getRequestURI().getPath();

        if (method.equals("POST") && path.equals("/orders"))
            { createOrder(ex); }
        else if (method.equals("GET") && path.startsWith("/orders/"))
            { getOrder(ex, idFrom(path)); }
        else if (method.equals("DELETE") && path.startsWith("/orders/"))
            { deleteOrder(ex, idFrom(path)); }
        else if (method.equals("DELETE") && path.startsWith("/clients/"))
            { deleteClient(ex, idFrom(path)); }
        else
            { sendError(ex, 404, "Route not found."); }
    }

    //============= Endpoints =============

    private void createOrder(HttpExchange ex) throws IOException
    {
        CreateOrderRequest req = gson.fromJson(readBody(ex), CreateOrderRequest.class);
        if (req == null)
            { throw new IllegalArgumentException("Request body is required."); }

        Order order = bakery.addOrder(
            req.newClient(), req.clientId(), req.name(), req.phone(),
            req.flavor(), req.cover(), req.toppings(),
            req.shape(), req.size(), req.floors(), req.deliveryDate());

        send(ex, 201, OrderResponse.from(order));
    }

    private void getOrder(HttpExchange ex, int orderId) throws IOException
    {
        send(ex, 200, OrderResponse.from(bakery.getOrderById(orderId)));
    }

    private void deleteOrder(HttpExchange ex, int orderId) throws IOException
    {
        bakery.deleteOrder(orderId);
        sendNoContent(ex);
    }

    private void deleteClient(HttpExchange ex, int clientId) throws IOException
    {
        bakery.deleteClient(clientId);
        sendNoContent(ex);
    }

    //============= Utilities =============

    private void addCorsHeaders(HttpExchange ex)
    {
        ex.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
        ex.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
        ex.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");
    }

    // "/orders/5" -> 5. Throws NumberFormatException if it is not a number.
    private int idFrom(String path)
    {
        return Integer.parseInt(path.substring(path.lastIndexOf('/') + 1));
    }

    private String readBody(HttpExchange ex) throws IOException
    {
        return new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
    }

    private void send(HttpExchange ex, int status, Object body) throws IOException
    {
        byte[] bytes = gson.toJson(body).getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().add("Content-Type", "application/json; charset=utf-8");
        ex.sendResponseHeaders(status, bytes.length);
        ex.getResponseBody().write(bytes);
        ex.close();
    }

    private void sendError(HttpExchange ex, int status, String message) throws IOException
    {
        send(ex, status, Map.of("error", String.valueOf(message)));
    }

    private void sendNoContent(HttpExchange ex) throws IOException
    {
        ex.sendResponseHeaders(204, -1);
        ex.close();
    }
}