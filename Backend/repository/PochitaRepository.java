/*
This class handles the database connection
and performs operations with orders and clients.
*/

package repository;

import model.Cake;
import model.Client;
import model.Order;

import java.sql.*;

public class PochitaRepository {
    private static final String URL = "jdbc:sqlite:Backend/data/pochita.db";

    //============= Method to get a database connection =============
    private Connection getConnection() 
    {
        try {

            Connection connection = DriverManager.getConnection(URL);
            connection.createStatement().execute("PRAGMA foreign_keys = ON;");
            
            return connection;

        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }
    //===============================================================

    /* __________________________________________________________
    Inserts a new order into the database and returns it
    with its generated ID.
    ___________________________________________________________ */
    public Order insertOrder(Client client, Cake cake, String deliveryDate) 
    {
        String sql = "INSERT INTO orders (client_id, flavor, cover, toppings, shape, size, floors, delivery_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

        try (Connection conn = getConnection();

             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            stmt.setInt(1, client.getId());
            stmt.setString(2, cake.getFlavor());
            stmt.setString(3, cake.getCover());
            stmt.setString(4, cake.getToppings());
            stmt.setString(5, cake.getShape());
            stmt.setString(6, cake.getSize());
            stmt.setInt(7, cake.getFloors());
            stmt.setString(8, deliveryDate);
            stmt.executeUpdate();
            ResultSet keys = stmt.getGeneratedKeys();
            keys.next();

            return new Order(keys.getInt(1), client, cake, deliveryDate);
            
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    /* __________________________________________________________
    Inserts a new client into the database and returns it
    with its generated ID.
    ___________________________________________________________ */
    public Client insertClient(String name, String phone) 
    {
        String sql = "INSERT INTO clients (name, phone) VALUES (?, ?)";

        try (
            Connection conn = getConnection();
            PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) 
            {
            stmt.setString(1, name);
            stmt.setString(2, phone);
            stmt.executeUpdate();

            ResultSet keys = stmt.getGeneratedKeys();
            keys.next();

            return new Client(keys.getInt(1), name, phone);
            
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    /* __________________________________________________________
    Checks if a client with the given name and phone
    already exists in the database.
    ___________________________________________________________ */
    public boolean clientExists(String name, String phone) 
    {
        String sql = "SELECT 1 FROM clients WHERE name = ? AND phone = ?";
        
        try (
            Connection conn = getConnection();
            PreparedStatement stmt = conn.prepareStatement(sql)) 
            {
            stmt.setString(1, name);
            stmt.setString(2, phone);

            return stmt.executeQuery().next();

        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    /* __________________________________________________________
    Finds and returns a client by ID, or null if not found.
    ___________________________________________________________ */
    public Client findClientById(int id) 
    {
        String sql = "SELECT id, name, phone FROM clients WHERE id = ?";
        try (Connection conn = getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, id);
            ResultSet rs = stmt.executeQuery();
            if (rs.next()) {
                return new Client(rs.getInt("id"), rs.getString("name"), rs.getString("phone"));
            }
            return null;
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    /* __________________________________________________________
    Deletes an order by ID and returns true if a row was deleted.
    ___________________________________________________________ */
    public boolean dropOrder(int orderId) 
    {
        String sql = "DELETE FROM orders WHERE id = ?";
        try (Connection conn = getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, orderId);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    /* __________________________________________________________
    Deletes all orders for a client and then deletes the client.
    Returns true if the client existed and was deleted.
    ___________________________________________________________ */
    public boolean dropClient(int clientId) 
    {
        String deleteOrdersSql = "DELETE FROM orders WHERE client_id = ?";
        String deleteClientSql = "DELETE FROM clients WHERE id = ?";

        try (Connection conn = getConnection();
             PreparedStatement ordersStmt = conn.prepareStatement(deleteOrdersSql);
             PreparedStatement clientStmt = conn.prepareStatement(deleteClientSql)) {

            ordersStmt.setInt(1, clientId);
            ordersStmt.executeUpdate();

            clientStmt.setInt(1, clientId);
            return clientStmt.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    /* __________________________________________________________
    Finds and returns an order by its ID (including client data),
    or null if not found.
    ___________________________________________________________ */
    public Order findOrderById(int orderId) 
    {
        String sql = "SELECT o.*, c.name, c.phone FROM orders o "
                   + "JOIN clients c ON o.client_id = c.id WHERE o.id = ?";

        try (Connection conn = getConnection();

             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, orderId);
            ResultSet rs = stmt.executeQuery();

            if (rs.next()) 
                {
                Client client = new Client(
                    rs.getInt("client_id"),
                    rs.getString("name"),
                    rs.getString("phone")
                );

                Cake cake = new Cake(
                    rs.getString("flavor"),
                    rs.getString("cover"),
                    rs.getString("toppings"),
                    rs.getString("shape"),
                    rs.getString("size"),
                    rs.getInt("floors")
                );
                return new Order(
                    rs.getInt("id"),
                    client,
                    cake,
                    rs.getString("delivery_date")
                );

            } else { return null; }   

        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    } 
}