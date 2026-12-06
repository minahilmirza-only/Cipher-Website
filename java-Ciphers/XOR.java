import java.util.Scanner;

public class XOR {

    public static String encrypt(String plaintext, String key) {
        if (plaintext == null || plaintext.isEmpty()) {
            throw new IllegalArgumentException("Plaintext cannot be empty.");
        }
        if (key == null || key.isEmpty()) {
            throw new IllegalArgumentException("Key cannot be empty.");
        }

        StringBuilder hexOut = new StringBuilder();
        for (int i = 0; i < plaintext.length(); i++) {
            char k = key.charAt(i % key.length());
            int xorVal = plaintext.charAt(i) ^ k;
            if (i > 0) {
                hexOut.append(' ');
            }
            hexOut.append(String.format("%02X", xorVal));
        }
        return hexOut.toString();
    }

    public static String decrypt(String hexCiphertext, String key) {
        if (hexCiphertext == null || hexCiphertext.trim().isEmpty()) {
            throw new IllegalArgumentException("Ciphertext cannot be empty.");
        }
        if (key == null || key.isEmpty()) {
            throw new IllegalArgumentException("Key cannot be empty.");
        }

        String[] parts = hexCiphertext.trim().split("\\s+");
        StringBuilder plainOut = new StringBuilder();

        for (int i = 0; i < parts.length; i++) {
            int byteVal;
            try {
                byteVal = Integer.parseInt(parts[i], 16);
            } catch (NumberFormatException e) {
                throw new IllegalArgumentException("Invalid hex byte: " + parts[i]);
            }
            char k = key.charAt(i % key.length());
            plainOut.append((char) (byteVal ^ k));
        }
        return plainOut.toString();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        System.out.print("Enter message: ");
        String msg = sc.nextLine();

        System.out.print("Enter key: ");
        String key = sc.nextLine();

        String encrypted = encrypt(msg, key);
        String decrypted = decrypt(encrypted, key);

        System.out.println("Encrypted (Hex): " + encrypted);
        System.out.println("Decrypted: " + decrypted);

        sc.close();
    }
}