import java.nio.charset.StandardCharsets;
import java.util.Base64;

public class OTP {

    public static String encrypt(String plaintext, String key) {
        if (plaintext == null || plaintext.isEmpty()) {
            throw new IllegalArgumentException("Plaintext cannot be empty.");
        }
        if (key == null || key.isEmpty()) {
            throw new IllegalArgumentException("Key cannot be empty.");
        }

        byte[] textBytes = plaintext.getBytes(StandardCharsets.UTF_8);
        byte[] keyBytes = key.getBytes(StandardCharsets.UTF_8);

        if (textBytes.length != keyBytes.length) {
            throw new IllegalArgumentException("Key must have the same byte length as plaintext.");
        }

        byte[] encrypted = new byte[textBytes.length];
        for (int i = 0; i < textBytes.length; i++) {
            encrypted[i] = (byte) (textBytes[i] ^ keyBytes[i]);
        }

        return Base64.getEncoder().encodeToString(encrypted);
    }

    public static String decrypt(String ciphertext, String key) {
        if (ciphertext == null || ciphertext.isEmpty()) {
            throw new IllegalArgumentException("Ciphertext cannot be empty.");
        }
        if (key == null || key.isEmpty()) {
            throw new IllegalArgumentException("Key cannot be empty.");
        }

        byte[] encrypted;
        try {
            encrypted = Base64.getDecoder().decode(ciphertext.trim());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Ciphertext is not valid Base64.");
        }

        byte[] keyBytes = key.getBytes(StandardCharsets.UTF_8);
        if (encrypted.length != keyBytes.length) {
            throw new IllegalArgumentException("Key must have the same byte length as ciphertext.");
        }

        byte[] decrypted = new byte[encrypted.length];
        for (int i = 0; i < encrypted.length; i++) {
            decrypted[i] = (byte) (encrypted[i] ^ keyBytes[i]);
        }

        return new String(decrypted, StandardCharsets.UTF_8);
    }

    public static void main(String[] args) {
        String plaintext = "HELLO";
        String key = "XMCKL";

        String encrypted = encrypt(plaintext, key);
        String decrypted = decrypt(encrypted, key);

        System.out.println("Original Text: " + plaintext);
        System.out.println("Key: " + key);
        System.out.println("Encrypted Text: " + encrypted);
        System.out.println("Decrypted Text: " + decrypted);
    }
}