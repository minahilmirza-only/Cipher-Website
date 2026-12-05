import java.util.Scanner;

public class XOR {
    public static void main(String[] args) {

        Scanner sc = new Scanner(System.in);

        System.out.print("Enter message: ");
        String msg = sc.nextLine();

        System.out.print("Enter key: ");
        char key = sc.next().charAt(0);

        String encrypted = "";

        // Encryption
        for (int i = 0; i < msg.length(); i++) {
            encrypted += (char)(msg.charAt(i) ^ key);
        }

        System.out.println("Encrypted: " + encrypted);

        String decrypted = "";

        // Decryption
        for (int i = 0; i < encrypted.length(); i++) {
            decrypted += (char)(encrypted.charAt(i) ^ key);
        }

        System.out.println("Decrypted: " + decrypted);

        sc.close();
    }
}