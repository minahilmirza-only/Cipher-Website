import java.util.Scanner;

public class Ceaser {

    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);

        System.out.print("Enter your message: ");
        String message = input.nextLine();

        System.out.print("Enter shift key: ");
        int key = input.nextInt();

        // Normalize key so negative or >26 shifts wrap properly
        key = ((key % 26) + 26) % 26;

        String encrypted = "";
        String decrypted = "";

        // Encryption
        for (int i = 0; i < message.length(); i++) {
            char ch = message.charAt(i);

            if (ch >= 'A' && ch <= 'Z') {
                ch = (char) ((ch - 'A' + key) % 26 + 'A');
            } else if (ch >= 'a' && ch <= 'z') {
                ch = (char) ((ch - 'a' + key) % 26 + 'a');
            }

            encrypted += ch;
        }

        // Decryption
        for (int i = 0; i < encrypted.length(); i++) {
            char ch = encrypted.charAt(i);

            if (ch >= 'A' && ch <= 'Z') {
                ch = (char) ((ch - 'A' - key + 26) % 26 + 'A');
            } else if (ch >= 'a' && ch <= 'z') {
                ch = (char) ((ch - 'a' - key + 26) % 26 + 'a');
            }

            decrypted += ch;
        }

        System.out.println("Encrypted Message: " + encrypted);
        System.out.println("Decrypted Message: " + decrypted);

        input.close();
    }
}